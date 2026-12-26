import { LabReportContent, VivaItem } from '../sharedTexts';

export const NEWTONS_RINGS_RADIUS_TEXTS = {
  title: "Newton's Rings: Radius of Curvature",
  subtitle:
    'Measure dark interference ring diameters in reflected sodium light (λ = 589 nm) to determine the radius of curvature R of a plano-convex lens.',
  objective:
    "To determine the radius of curvature R of the curved surface of a plano-convex lens by forming Newton's rings with monochromatic sodium light (λ = 589 nm) and plotting D_n² against ring order n.",
  formulaBanner: 'D_n² = 4 n λ R   ⇒   R = Slope / (4 λ)   (λ = 589 nm = 5.89 × 10⁻⁵ cm)',
  tableHeading: "Observation Table: Dark Ring Diameters (Newton's Rings)",
  vivaHeading: "Viva Voce — Newton's Rings: Radius of Curvature",
  precautions: [
    'Clean both the plano-convex lens and the optically flat glass plate gently with lens tissue so no dust particles lift the lens off the plate.',
    'Keep the inclined glass plate accurately at 45° to the horizontal so monochromatic sodium rays strike the air film at normal incidence.',
    'Always move the travelling microscope screw in one direction while recording successive ring tangents to avoid backlash error.',
    'Focus the travelling microscope carefully on the central dark spot and rings so there is no parallax between the crosswire and the rings.',
    'Record the microscope reading along a true diameter passing through the center of the ring pattern; an off-center chord underestimates D_n.',
    'Use a plano-convex lens of large radius of curvature so the rings are well separated and easily measurable with the microscope vernier.',
  ],
};

export const NEWTONS_RINGS_RADIUS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "How are Newton's rings formed in this experiment?",
    answer:
      'They are formed by interference between two coherent light waves: one reflected from the lower curved surface of the plano-convex lens and the other reflected from the upper surface of the optically flat glass plate below the thin air film.',
  },
  {
    id: 2,
    question: "Why is the central spot dark in reflected Newton's rings?",
    answer:
      'At the point of contact the air film thickness is zero, so the geometrical path difference is zero. However, the ray reflected at the denser glass plate undergoes an abrupt phase change of π (path difference λ/2), producing destructive interference and a dark center.',
  },
  {
    id: 3,
    question: "Why are Newton's rings circular in shape?",
    answer:
      'Each ring is a locus of constant air-film thickness t. Because the lower surface of the plano-convex lens is spherical, points of equal film thickness lie on concentric circles centered at the point of contact.',
  },
  {
    id: 4,
    question: 'Why do the rings get closer together as ring order n increases?',
    answer:
      'Dark ring radius varies as r_n = √(n λ R). The radial spacing between adjacent rings is proportional to (√(n+1) − √n), which decreases steadily as n increases.',
  },
  {
    id: 5,
    question: 'What is the role of the 45° inclined glass plate?',
    answer:
      'It acts as a beam splitter: it reflects the horizontal parallel sodium beam vertically downward at normal incidence onto the lens-plate assembly, and then transmits the interfering reflected rays upward into the travelling microscope.',
  },
  {
    id: 6,
    question: 'Why do we measure ring diameters D_n instead of measuring radii directly from the center?',
    answer:
      'Locating the exact geometric center of the broad central dark spot introduces large uncertainty. Measuring the left and right tangents across the full diameter cancels any center-location error.',
  },
  {
    id: 7,
    question: 'What happens to the ring diameters if a transparent liquid of refractive index μ replaces air in the wedge?',
    answer:
      'The optical path difference becomes 2 μ t, so D_n² = 4 n λ R / μ. Because μ > 1, every ring contracts by a factor of 1/√μ.',
  },
  {
    id: 8,
    question: 'Why is plotting D_n² against n better than computing R from a single ring diameter?',
    answer:
      'If a tiny dust grain or slight lens deformation shifts the zero-thickness contact point by a constant t_0, the relation becomes D_n² = 4 n λ R − 8 R t_0. Taking the slope Δ(D_n²)/Δn eliminates that constant contact error.',
  },
];

export const NEWTONS_RINGS_RADIUS_REPORT: LabReportContent = {
  objective: NEWTONS_RINGS_RADIUS_TEXTS.objective,
  apparatus: [
    'Monochromatic sodium vapor lamp (λ = 589 nm)',
    'Condensing convex lens on optical stand',
    '45° inclined beam-splitter glass plate in wooden frame',
    'Plano-convex lens of large radius of curvature',
    'Optically flat glass plate on levelled dark base',
    'Travelling microscope with horizontal vernier scale (LC = 0.001 cm)',
  ],
  theory: [
    "When monochromatic light of wavelength λ falls normally on a thin wedge-shaped air film trapped between a plano-convex lens of radius of curvature R and a flat glass plate, light reflected from the upper and lower boundaries of the air film interferes.",
    'Including the π phase reversal at the denser lower glass plate, destructive interference occurs where 2t = nλ. Using the sagittal approximation r_n² = 2Rt for R >> t gives D_n² = 4 n λ R. Plotting D_n² versus ring number n produces a straight line of slope m = 4 λ R, from which R = m / (4 λ).',
  ],
  formula: 'D_n² = 4 n λ R   ⇒   R = Slope / (4 λ)',
  procedure: [
    'Clean the plano-convex lens and flat glass plate gently and place the curved lens face down on the flat plate.',
    'Switch on the sodium lamp and align the condensing lens to direct a horizontal parallel yellow beam onto the 45° glass plate.',
    'Adjust the 45° plate so light reflects vertically downward onto the lens-plate assembly and bright yellow light fills the microscope field.',
    'Focus the travelling microscope vertically until concentric dark and bright circular rings with a central dark spot appear sharp without parallax.',
    'Align the horizontal crosswire along a diameter passing directly through the center of the ring system.',
    'Move the microscope carriage to the left tangent of a chosen dark ring n and note reading x_L, then move steadily to the right tangent of the same ring and note x_R.',
    'Repeat left and right tangent measurements for at least three distinct dark ring orders n while moving the micrometer screw in one direction.',
    'Calculate D_n = |x_R − x_L| and D_n², plot D_n² against n, find the slope m = Δ(D_n²)/Δn, and compute R = m / (4 λ).',
  ],
  discussion: [
    'The linear increase of D_n² with dark ring order n confirms the parabolic air-film thickness profile t = r² / (2R) beneath the spherical lens surface.',
    'Extracting R from the slope Δ(D_n²)/Δn automatically cancels any small constant air gap at the central contact point caused by dust or elastic flattening.',
  ],
  precautions: NEWTONS_RINGS_RADIUS_TEXTS.precautions,
};
