import type { LabReportContent, VivaItem } from '../sharedTexts';

export const YOUNGS_DOUBLE_SLIT_TEXTS = {
  title: "Young's Double Slit",
  subtitle:
    'Measure double-slit interference fringe positions on an optical bench to determine fringe width β and the wavelength of monochromatic light.',
  objective:
    'To observe interference fringes produced by coherent light passing through a double slit on an optical bench, plot bright fringe position x_n against fringe order n to obtain fringe width β from the slope, and determine the wavelength λ of the monochromatic light source using λ = βd / D.',
  formulaBanner: 'λ = β · d / D   |   x_n = x₀ + n · β   ⇒   Slope = β',
  tableHeading: 'Observation Table — Bright Fringe Positions (Micrometer Eyepiece)',
  vivaHeading: "Viva Voce Questions — Young's Double Slit",
  precautions: [
    'Align the monochromatic light source, single slit, double slit, and micrometer eyepiece strictly coaxially at the same height along the optical bench.',
    'Keep the single slit narrow and parallel to both slits of the double slit so that the two emerging wavefronts remain spatially coherent and fringes stay sharp.',
    'Always turn the micrometer screw in one direction while taking a continuous series of fringe readings to eliminate mechanical backlash error.',
    'Measure the slit-to-eyepiece distance D directly along the graduated optical bench scale from the double-slit plane to the cross-wire focal plane of the eyepiece.',
    'Keep the slit separation d small (typically 0.30–0.60 mm) and D large (≥ 80 cm) so fringe width β is wide enough to measure accurately with a 0.01 mm micrometer.',
    'Record at least 3 to 6 distinct bright fringe orders across the central field and obtain β from the slope of x_n vs n rather than relying on a single adjacent pair.',
  ],
};

export const YOUNGS_DOUBLE_SLIT_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What is the physical principle behind Young's double-slit interference experiment?",
    answer:
      'Monochromatic light from a narrow single slit illuminates two closely spaced parallel slits S₁ and S₂, dividing the single wavefront into two coherent secondary sources with constant phase difference. Superposition of these two waves produces alternating bright fringes (constructive interference, path difference Δ = nλ) and dark fringes (destructive interference, Δ = (n + 1/2)λ) on the observing plane.',
  },
  {
    id: 2,
    question: 'Why is a narrow single slit placed between the lamp and the double slit?',
    answer:
      'An extended lamp emits waves with random phases from different points. The narrow single slit produces a single cylindrical wavefront that reaches both S₁ and S₂ in phase, ensuring spatial coherence across the double slit so stable, high-contrast interference fringes form.',
  },
  {
    id: 3,
    question:
      'Why is it better to determine fringe width β from the slope of x_n versus n instead of measuring only two adjacent fringes?',
    answer:
      'Measuring adjacent fringes (x₁ − x₀) suffers heavily from micrometer reading uncertainty and zero error. Fitting a straight line to fringe position x_n against order n across multiple fringes averages out random cross-wire setting errors and completely eliminates any constant zero offset x₀.',
  },
  {
    id: 4,
    question:
      'How does fringe width β change if (a) slit separation d is increased, or (b) screen distance D is increased?',
    answer:
      'Since β = λD / d, increasing the slit separation d decreases the fringe width β (fringes crowd closer together), whereas increasing the slit-to-screen distance D increases β proportionally (fringes spread farther apart).',
  },
  {
    id: 5,
    question: 'What happens to the interference pattern if monochromatic light is replaced by white light?',
    answer:
      'The central fringe (n = 0) remains white because path difference is zero for all wavelengths simultaneously. Immediately flanking it are a few colored fringes (violet closest to center, red farther out since β ∝ λ), and beyond a few orders the different wavelengths overlap completely to produce uniform white illumination.',
  },
  {
    id: 6,
    question:
      "What happens if the entire Young's double-slit apparatus is immersed in a transparent liquid of refractive index μ?",
    answer:
      'The wavelength of light inside the medium reduces to λ′ = λ / μ while d and D remain unchanged. Consequently, the fringe width decreases by the factor μ: β′ = β / μ.',
  },
  {
    id: 7,
    question: 'Why can two independent lamps placed behind S₁ and S₂ never produce a sustained interference pattern?',
    answer:
      'Two independent sources emit photons from uncorrelated atomic transitions whose relative phase fluctuates randomly billions of times per second. The interference maxima and minima shift rapidly and average out to uniform intensity.',
  },
  {
    id: 8,
    question: 'Why must the micrometer eyepiece screw always be rotated in one direction during a set of readings?',
    answer:
      'Mechanical screw threads have slight play called backlash. Reversing the screw direction introduces a dead zone where the drum turns without moving the cross-wire, causing systematic errors in measured fringe positions.',
  },
];

export const YOUNGS_DOUBLE_SLIT_REPORT: LabReportContent = {
  objective: YOUNGS_DOUBLE_SLIT_TEXTS.objective,
  theory: [
    'When coherent monochromatic light of wavelength λ from a narrow single slit illuminates two parallel slits S₁ and S₂ separated by distance d, the two slits act as coherent secondary sources in phase.',
    'On an observing plane or micrometer eyepiece placed at distance D (D >> d), constructive interference produces bright fringes wherever path difference d sinθ ≈ d(x_n − x₀) / D = nλ, giving x_n = x₀ + n(λD / d) = x₀ + nβ.',
    'Because consecutive bright fringes are equally spaced by fringe width β = λD / d, plotting bright fringe position x_n against integer order n yields a straight line whose slope equals β, from which λ = βd / D.',
  ],
  formula: 'λ = (β × d) / D   |   x_n = x₀ + β · n   ⇒   Slope = β',
  apparatus: [
    'Monochromatic light source (Sodium vapour lamp / He–Ne laser / Mercury lamp with filter)',
    'Graduated optical bench with four levelled uprights',
    'Adjustable narrow single slit (S)',
    'Precision double-slit slide (S₁, S₂) of known slit separation d',
    'Travelling microscope / micrometer eyepiece (least count 0.01 mm) with vertical cross-wire',
  ],
  procedure: [
    'Mount the monochromatic light source, single slit, double-slit slide, and micrometer eyepiece coaxially along the levelled optical bench.',
    'Switch on the light source and adjust the single slit so it is narrow and strictly parallel to the double slit until crisp vertical interference bands appear in the eyepiece.',
    'Enter or verify the double-slit separation d (measured separately with a travelling microscope) and read the slit-to-eyepiece distance D from the optical bench scale.',
    'Focus the eyepiece so both the vertical cross-wire and the interference fringes are sharp without parallax.',
    'Rotate the micrometer screw in one consistent direction to align the cross-wire successively with the centers of at least 3 to 6 bright fringes, recording fringe order n and micrometer reading x_n.',
    'Plot fringe position x_n (mm) against fringe order n and determine fringe width β from the straight-line slope.',
    'Calculate the wavelength λ = βd / D in nanometers and compute the percentage error against the source standard.',
  ],
  discussion: [
    'The measured bright fringe positions x_n vary linearly with integer fringe order n, confirming uniform double-slit fringe spacing β = λD / d.',
    'Extracting β from the ordinary least-squares slope of x_n vs n eliminates any constant micrometer zero offset x₀ and reduces random setting uncertainty.',
    'Residual percentage error arises mainly from the 0.01 mm micrometer least count, uncertainty in measuring small slit separation d, and slight alignment parallax.',
  ],
  precautions: YOUNGS_DOUBLE_SLIT_TEXTS.precautions,
};
