import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SINGLE_SLIT_TEXTS = {
  title: 'Single Slit Diffraction',
  subtitle: 'Wavelength of Monochromatic Light from Fraunhofer Diffraction Minima',
  objective:
    'To observe the Fraunhofer single-slit diffraction pattern of a monochromatic light source, measure the symmetric positions of dark minima on both sides of the central bright maximum for known slit width a and screen distance D, plot x_m versus order m, and determine the wavelength λ of the light.',
  formulaBanner: 'a · sin θ = m · λ  |  x_m ≈ m · λ · D / a  |  λ = slope × a / D',
  precautions: [
    'Ensure the single slit edges are sharp, clean, and strictly vertical so that the diffraction minima remain crisp and symmetrical.',
    'Measure the slit width a accurately using a travelling microscope or calibrated micrometer before recording fringe positions.',
    'Keep the slit plane strictly parallel to the observation screen and measure the perpendicular distance D carefully with a metre scale.',
    'Always move the micrometer eyepiece in one consistent direction while crossing dark minima to eliminate screw backlash error.',
    'Measure both left (x_L) and right (x_R) positions for each order m and compute x_m = (x_R − x_L) / 2 to cancel any central-zero offset.',
    'Never look directly into a laser beam; observe the diffraction pattern safely on the screen or through the attenuated eyepiece.',
    'Switch OFF the monochromatic light source immediately after completing all measurements.',
  ],
  vivaHeading: 'Viva Voce — Single Slit Diffraction',
};

export const SINGLE_SLIT_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the difference between Fresnel and Fraunhofer diffraction?',
    answer:
      'In Fraunhofer diffraction, both the source and the screen are effectively at infinite distance from the slit (plane wavefronts achieved with lenses or a collimated laser). In Fresnel diffraction, the source or screen is at a finite distance so spherical or cylindrical wavefronts reach the aperture.',
  },
  {
    id: 2,
    question: 'Why does the condition a sin θ = m λ give dark minima in single-slit diffraction rather than bright maxima?',
    answer:
      'When a sin θ = m λ, the slit can be divided into 2m equal zones such that wavelets from adjacent zones differ in path length by λ/2 and cancel pairwise completely, producing zero resultant intensity (a dark minimum).',
  },
  {
    id: 3,
    question: 'How does the width of the central bright maximum compare with the width of each secondary maximum?',
    answer:
      'The central bright maximum spans from m = −1 to m = +1 (total width 2λD/a), which is exactly twice as wide as any secondary maximum (width λD/a between consecutive minima m and m + 1).',
  },
  {
    id: 4,
    question: 'What happens to the diffraction pattern if the slit width a is narrowed?',
    answer:
      'Since x_m = m λ D / a is inversely proportional to a, narrowing the slit spreads the diffraction pattern wider across the screen, though the overall transmitted intensity decreases.',
  },
  {
    id: 5,
    question: 'Why do we measure both left and right dark minima positions x_L and x_R for each order m?',
    answer:
      'Taking half the total span x_m = (x_R − x_L) / 2 cancels out any slight uncertainty in locating the exact geometric centre (x = 0) of the broad central bright maximum.',
  },
  {
    id: 6,
    question: 'Why do the secondary maxima grow rapidly dimmer as the order increases?',
    answer:
      'The Fraunhofer intensity follows I(θ) = I₀ (sin β / β)² with β = (π a sin θ)/λ. At the first secondary maximum (β ≈ 3π/2), I/I₀ ≈ 4.7%; at the second (β ≈ 5π/2), I/I₀ ≈ 1.6%, falling approximately as 1/β².',
  },
  {
    id: 7,
    question: 'When is the small-angle approximation x_m ≈ m λ D / a valid in this experiment?',
    answer:
      'When D is much larger than x_m (typically x_m / D < 0.05, i.e., θ < 3°), sin θ ≈ tan θ = x_m / D holds to better than 0.2% accuracy.',
  },
  {
    id: 8,
    question: 'What happens if the slit width a becomes smaller than the wavelength λ of the light?',
    answer:
      'For a < λ, sin θ = m λ / a exceeds 1 even for m = 1, so no dark diffraction minima can form anywhere on the screen; the entire field is illuminated by the spread-out central maximum.',
  },
];

export const SINGLE_SLIT_REPORT: LabReportContent = {
  objective: SINGLE_SLIT_TEXTS.objective,
  theory: [
    'When a plane monochromatic wave of wavelength λ passes through a narrow vertical single slit of width a, secondary Huygens wavelets from different parts of the wavefront interfere on a distant screen placed at perpendicular distance D.',
    'The Fraunhofer intensity distribution is given by I(θ) = I₀ (sin β / β)², where β = (π a sin θ) / λ. Destructive interference (dark minima) occurs whenever β = ±mπ (m = 1, 2, 3, ...), yielding the diffraction minimum equation a sin θ_m = m λ.',
    'For small diffraction angles (x_m ≪ D), sin θ_m ≈ tan θ_m = x_m / D, so x_m = (λ D / a) · m. Plotting the mean minimum half-distance x_m against order m gives a straight line whose slope equals λ D / a, from which λ = slope × a / D.',
  ],
  formula: 'a · sin θ = m · λ  ⇒  x_m ≈ (λ · D / a) · m  ⇒  λ = (slope × a) / D',
  apparatus: [
    'Collimated monochromatic light source (He–Ne laser, green diode laser, or sodium lamp with collimator)',
    'Precision adjustable single slit mounted on an upright optical bench holder',
    'Graduated optical bench with metre scale (to measure slit-to-screen distance D)',
    'Observation screen with translucent millimetre scale and micrometer eyepiece',
  ],
  procedure: [
    'Align the monochromatic light source, adjustable single slit, and viewing screen along the optical bench axis at the same vertical height.',
    'Set and verify the single slit width a (in mm) and measure the perpendicular slit-to-screen distance D (in m).',
    'Switch ON the light source and observe the bright central maximum flanked symmetrically by dark diffraction minima and dimmer secondary maxima.',
    'Move the micrometer eyepiece across the pattern to align the vertical crosswire on the centre of dark minimum order m = 1 on both the left (x_L) and right (x_R) sides, and compute x_m = (x_R − x_L) / 2.',
    'Repeat the symmetric dark-minimum measurement for at least 3 to 5 distinct orders (m = 1, 2, 3, 4, 5) while keeping a and D fixed.',
    'Plot x_m (mm) against order m, determine the best-fit slope, compute λ = slope × a / D in nanometres, and evaluate the percentage error against the standard source wavelength.',
  ],
  discussion: [
    'The measured dark minima positions increase linearly with order m, confirming Fraunhofer single-slit diffraction (a sin θ = m λ). Recording symmetric pairs (x_L, x_R) cancels zero-point drift and allows accurate determination of the monochromatic wavelength λ from the slope of x_m versus m.',
  ],
  precautions: SINGLE_SLIT_TEXTS.precautions,
};
