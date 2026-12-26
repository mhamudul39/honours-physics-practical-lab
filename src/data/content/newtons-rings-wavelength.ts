import { LabReportContent, VivaItem } from '../sharedTexts';

export const NEWTONS_RINGS_WAVELENGTH_TEXTS = {
  title: "Newton's Rings: Sodium Wavelength",
  subtitle:
    'Measure dark interference ring diameters with a plano-convex lens of known radius of curvature R to determine the wavelength λ of monochromatic sodium light.',
  objective:
    "To determine the wavelength λ of monochromatic sodium light by forming Newton's rings using a plano-convex lens of known radius of curvature R and measuring dark ring diameters D_n with a travelling microscope.",
  formulaBanner: 'λ = (D_{n+p}² − D_n²) / (4 p R)   |   D_n² = 4 n λ R  ⇒  λ = Slope / (4 R)',
  tableHeading: "Observation Table: Dark Ring Diameters for Wavelength Determination",
  vivaHeading: "Viva Voce — Newton's Rings: Sodium Wavelength",
  precautions: [
    'Use an accurately known value of the plano-convex lens radius of curvature R (previously measured with a spherometer or optical bench).',
    'Clean the lens and flat glass plate carefully before resting the curved surface on the plate to avoid dust-induced tilt.',
    'Keep the inclined glass plate accurately at 45° so the sodium light beam illuminates the thin air wedge at normal incidence.',
    'Always turn the travelling microscope micrometer screw in one consistent direction while crossing the rings to eliminate backlash error.',
    'Ensure the horizontal crosswire passes strictly through the center of the dark central spot so you measure true diameters, not chords.',
    'Use well-separated ring orders (large difference p) when computing (D_{n+p}² − D_n²) / (4 p R) to minimize fractional measurement error.',
  ],
};

export const NEWTONS_RINGS_WAVELENGTH_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why do we use the difference formula λ = (D_{n+p}² − D_n²) / (4 p R) instead of λ = D_n² / (4 n R)?',
    answer:
      'Due to dust, pressure deformation, or slight imperfection at the lens-plate contact point, the air film may have a small unknown thickness t_0 at the center. Subtracting D_n² from D_{n+p}² completely eliminates t_0 and any error in counting from the central spot.',
  },
  {
    id: 2,
    question: 'What is the physical meaning of the slope of the D_n² vs n graph?',
    answer:
      'Since D_n² = 4 n λ R (plus any constant contact offset), the slope of the straight line plotting D_n² against ring order n equals 4 λ R. Dividing the slope by 4R yields the wavelength λ.',
  },
  {
    id: 3,
    question: 'Why must a monochromatic source such as a sodium vapor lamp be used instead of white light?',
    answer:
      'Each wavelength in white light produces rings of a different diameter (D_n ∝ √λ). Beyond the first few rings, different colors overlap and wash out into uniform white illumination, whereas monochromatic light produces many sharp rings.',
  },
  {
    id: 4,
    question: 'Why is a plano-convex lens of large radius of curvature R preferred?',
    answer:
      'Because D_n = √(4 n λ R), a large radius R makes the rings wider and better spaced, allowing the travelling microscope crosswire to be aligned accurately on individual ring tangents.',
  },
  {
    id: 5,
    question: 'What happens if the curved lens is slightly lifted vertically off the flat plate by a distance Δt?',
    answer:
      'As the air-film thickness increases everywhere by Δt, the rings shrink radially inward toward the center and disappear one by one each time Δt increases by λ/2.',
  },
  {
    id: 6,
    question: 'Why is the central spot dark in reflected light but bright in transmitted light?',
    answer:
      'In reflected light, the ray reflected at the air-to-glass lower interface experiences a π phase shift (λ/2 path difference), causing destructive interference at zero thickness. In transmitted light there is no π phase shift, so the central spot is bright.',
  },
  {
    id: 7,
    question: 'How does the sodium D-line doublet affect Newton’s rings at very high ring orders?',
    answer:
      'Sodium light consists of two closely spaced wavelengths (589.0 nm and 589.6 nm). At low ring orders (n < 30) the two ring systems coincide almost completely, while at very high orders (around n ≈ 500) they fall out of phase and visibility drops.',
  },
  {
    id: 8,
    question: 'How is the known radius of curvature R of the plano-convex lens usually verified beforehand?',
    answer:
      'R is commonly measured independently using a spherometer (R = l²/(6h) + h/2) or by Boys’ optical reflection method before mounting the lens in the Newton’s rings apparatus.',
  },
];

export const NEWTONS_RINGS_WAVELENGTH_REPORT: LabReportContent = {
  objective: NEWTONS_RINGS_WAVELENGTH_TEXTS.objective,
  apparatus: [
    'Monochromatic sodium vapor lamp',
    'Condensing convex lens on adjustable stand',
    '45° inclined beam-splitter glass plate',
    'Plano-convex lens of known radius of curvature R',
    'Optically flat glass plate on levelled base',
    'Travelling microscope with horizontal vernier scale (LC = 0.001 cm)',
  ],
  theory: [
    "In reflected monochromatic light of wavelength λ, destructive interference in the air wedge between a plano-convex lens of known radius of curvature R and a flat glass plate produces concentric dark rings obeying D_n² = 4 n λ R.",
    'Taking the difference between ring orders (n + p) and n eliminates any constant contact-point thickness error, giving λ = (D_{n+p}² − D_n²) / (4 p R). Equivalently, the best-fit linear slope of D_n² versus n equals 4 λ R, yielding λ = Slope / (4 R).',
  ],
  formula: 'λ = (D_{n+p}² − D_n²) / (4 p R)   |   λ = Slope / (4 R)',
  procedure: [
    'Record the known radius of curvature R (cm) of the plano-convex lens under test.',
    'Clean the lens and flat glass plate and rest the curved lens surface gently at the center of the flat glass plate.',
    'Switch on the sodium lamp and align the condensing lens and 45° glass plate to send parallel light normally downward onto the air film.',
    'Focus the travelling microscope vertically until sharp concentric dark and bright circular rings appear with no parallax.',
    'Align the horizontal crosswire through the center of the dark central spot.',
    'Measure left tangent x_L and right tangent x_R of at least three distinct dark ring orders n while moving the micrometer screw in one direction.',
    'Compute D_n = |x_R − x_L| and D_n², plot D_n² versus n, obtain the linear slope (4 λ R), and compute λ using both (D_{n+p}² − D_n²) / (4 p R) and Slope / (4 R).',
  ],
  discussion: [
    'Comparing the pairwise difference formula (D_{n+p}² − D_n²) / (4 p R) with the OLS slope method confirms consistency across the measured ring orders.',
    'Any small percentage error typically stems from microscope vernier rounding (0.001 cm), slight off-center chord alignment, or uncertainty in the calibration of R.',
  ],
  precautions: NEWTONS_RINGS_WAVELENGTH_TEXTS.precautions,
};
