import type { LabReportContent, VivaItem } from '../sharedTexts';

export const MICHELSON_TEXTS = {
  title: 'Michelson Interferometer',
  subtitle: 'Wavelength of Monochromatic Light by Counting Circular Fringe Shifts',
  objective:
    'To adjust a Michelson interferometer for circular Haidinger interference fringes, count the number of fringes N crossing a fixed reference crosswire for several measured displacements d of the movable mirror M₁, plot d versus N, and determine the wavelength λ of the monochromatic light.',
  formulaBanner: '2d = N · λ  |  λ = 2d / N  |  Slope (dd / dN) = λ / 2',
  precautions: [
    'Always rotate the precision micrometer screw in one consistent direction during an entire measurement series to eliminate screw backlash error.',
    'Do not touch the front-silvered optical surfaces of mirrors M₁, M₂, or the half-silvered beam splitter with bare fingers.',
    'Ensure the interferometer rests on a rigid, vibration-free optical table so circular fringes stay steady while counting.',
    'Count at least 20 to 100 fringes per displacement step so fractional-fringe judgement error stays negligible.',
    'Keep the compensating plate in place between the beam splitter and fixed mirror M₂ so both arms traverse equal glass thickness.',
    'Turn the micrometer drum slowly and smoothly while tracking fringes crossing the reference crosswire so no fringe is missed.',
    'Switch OFF the monochromatic light source immediately after completing all measurements.',
  ],
  vivaHeading: 'Viva Voce — Michelson Interferometer',
};

export const MICHELSON_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does the optical path difference equal 2d rather than d when movable mirror M₁ is displaced by d?',
    answer:
      'Light travels to mirror M₁ and reflects back along the same arm to the beam splitter, so moving M₁ by distance d changes the round-trip optical path length in that arm by 2d.',
  },
  {
    id: 2,
    question: 'What is the function of the compensating plate in a Michelson interferometer?',
    answer:
      'The beam reflected toward M₁ passes through the glass beam-splitter substrate three times, whereas the beam toward M₂ passes through it only once. An identical uncoated glass compensating plate placed parallel to the beam splitter equalizes the optical glass path in both arms, which is essential especially for white-light fringes.',
  },
  {
    id: 3,
    question: 'What type of fringes are observed when mirrors M₁ and M₂ are strictly perpendicular?',
    answer:
      'Concentric circular fringes of equal inclination (Haidinger fringes) are observed, localized at infinity, because optical path difference 2d cos θ depends only on the angle of inclination θ.',
  },
  {
    id: 4,
    question: 'Why must the micrometer screw always be turned in a single direction while counting fringes?',
    answer:
      'Reversing the micrometer screw introduces mechanical play (backlash) in the threads and gear reduction train, causing the drum reading to change before mirror M₁ actually begins moving.',
  },
  {
    id: 5,
    question: 'What happens to the circular fringes at the centre as the path difference 2d increases?',
    answer:
      'As the separation d between M₁ and the virtual image M₂′ increases, new circular fringes continuously emerge from the centre and expand outward toward the periphery.',
  },
  {
    id: 6,
    question: 'How much mirror displacement corresponds to a shift of exactly one full interference fringe?',
    answer:
      'From 2d = Nλ, setting N = 1 gives d = λ / 2. For visible light around 600 nm, shifting by one fringe corresponds to moving mirror M₁ by only about 0.30 μm.',
  },
  {
    id: 7,
    question: 'Why do we count a large number of fringes (such as 20 to 100) rather than just 1 or 2?',
    answer:
      'A small visual uncertainty of ±0.2 fringe produces a 20% error if N = 1, but only a 0.2% error when N = 100, and larger mirror travel d reduces micrometer reading percentage error.',
  },
  {
    id: 8,
    question: 'What happens if the mirrors M₁ and M₂ are slightly tilted out of perpendicularity?',
    answer:
      'The air film between M₁ and the virtual image M₂′ becomes wedge-shaped, converting the concentric circular Haidinger fringes into curved or nearly straight localized fringes of equal thickness (Fizeau fringes).',
  },
];

export const MICHELSON_REPORT: LabReportContent = {
  objective: MICHELSON_TEXTS.objective,
  theory: [
    'In a Michelson interferometer, light from an extended monochromatic source strikes a 45° half-silvered beam splitter and divides into two coherent beams directed toward fixed mirror M₂ and movable mirror M₁.',
    'After reflection, the two beams recombine at the beam splitter and interfere to form concentric circular Haidinger fringes of equal inclination on the observation screen (or telescope focal plane).',
    'When movable mirror M₁ is translated parallel to itself by distance d using a precision micrometer screw, the round-trip optical path difference changes by 2d. Each full wavelength shift λ causes one complete fringe to cross the central reference mark, so 2d = N λ ⇒ d = (λ / 2) · N.',
    'Plotting mirror displacement d (μm) versus counted fringes N yields a straight line whose slope equals λ / 2, from which λ = 2 × slope.',
  ],
  formula: '2d = N · λ  ⇒  λ = 2d / N  |  Slope (dd / dN) = λ / 2  ⇒  λ = 2 × slope',
  apparatus: [
    'Michelson interferometer base with optically flat front-silvered mirrors M₁ (movable) and M₂ (fixed)',
    '45° half-silvered beam splitter (BS) and matched compensating glass plate (CP)',
    'Precision micrometer screw with vernier/fine reduction drive for mirror M₁',
    'Monochromatic light source (He–Ne laser, sodium vapour lamp, or mercury lamp with green filter)',
    'Viewing screen / eyepiece telescope with central reference crosswire',
  ],
  procedure: [
    'Level the Michelson interferometer on a vibration-free table and verify that the monochromatic source, beam splitter, compensating plate, and mirrors M₁ and M₂ are clean and aligned.',
    'Switch ON the monochromatic light source and adjust the rear tilt screws of fixed mirror M₂ until crisp, concentric circular Haidinger fringes appear centred on the reference crosswire.',
    'Turn the micrometer screw slowly in one forward direction to take up any mechanical backlash, align a bright fringe on the central reference mark, and note the initial zero reading.',
    'Advance the micrometer smoothly in the same direction while counting N fringes (e.g., N = 20) crossing the reference mark, stop with a bright fringe centred on the mark, and record displacement d (μm) and fringe count N.',
    'Continue advancing in the same direction to record at least 3 to 6 distinct (N, d) pairs (such as N = 20, 40, 60, 80, 100).',
    'Plot mirror displacement d (μm) against fringe count N, determine the best-fit straight-line slope (dd/dN = λ/2), compute λ = 2 × slope in nanometres, and calculate the percentage error.',
  ],
  discussion: [
    'The measured mirror displacements d vary linearly with fringe count N, confirming the interference path-difference relation 2d = Nλ. Obtaining λ from twice the slope of d versus N averages over all readings and minimizes individual fringe-judgement errors.',
  ],
  precautions: MICHELSON_TEXTS.precautions,
};
