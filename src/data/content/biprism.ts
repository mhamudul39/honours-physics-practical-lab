import type { LabReportContent, VivaItem } from '../sharedTexts';

export const BIPRISM_TEXTS = {
  objective:
    'To determine the wavelength of a monochromatic light source using Fresnel’s biprism by measuring the interference fringe width with an eyepiece micrometer and finding the virtual source separation by the convex lens displacement method.',
  formulaBanner: 'λ = β · d / D   |   d = √(d₁ · d₂)',
  precautions: [
    'Keep the slit narrow and strictly vertical so that it is parallel to the refracting edge of the Fresnel biprism.',
    'Keep all optical uprights (slit, biprism, convex lens, and eyepiece) at the same optical height along the bench axis.',
    'Rotate the micrometer screw in one direction only during each traverse to eliminate backlash error.',
    'Ensure the slit-to-eyepiece distance D is greater than four times the focal length (D > 4f) before performing the displacement method.',
    'Do not disturb the slit, biprism, or eyepiece positions between measuring fringe width β and measuring d₁ and d₂.',
    'Count and record fringes across a wide span of fringe numbers to minimize percentage error in slope β.',
  ],
};

export const BIPRISM_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is a Fresnel biprism and why is its obtuse angle made close to 180°?',
    answer:
      'A Fresnel biprism is a single glass prism formed by joining two thin prisms of very small acute angle (about 0.5° each) base to base, giving an obtuse angle near 179°. The tiny refracting angles keep the two virtual coherent sources very close together (small d) so that measurable, well-separated interference fringes are formed.',
  },
  {
    id: 2,
    question: 'How does Fresnel’s biprism produce two coherent light sources?',
    answer:
      'Light from a single narrow vertical slit falls on the two halves of the biprism and undergoes small refraction in opposite directions. Extending the refracted rays backward creates two virtual images S₁ and S₂ of the same slit, which maintain a constant phase relationship and act as coherent sources.',
  },
  {
    id: 3,
    question: 'Why must the slit be strictly parallel to the refracting edge of the biprism?',
    answer:
      'If the slit is tilted relative to the biprism edge, the path difference varies along the height of the slit and overlapping fringes wash each other out. Aligning them parallel produces sharp, high-contrast vertical interference fringes.',
  },
  {
    id: 4,
    question: 'Explain the convex lens displacement method for finding the virtual source separation d.',
    answer:
      'A convex lens of focal length f is placed between the biprism and eyepiece with D > 4f. Two conjugate lens positions produce sharp real images of S₁ and S₂ in the eyepiece plane: a magnified separation d₁ = d(v/u) and a diminished separation d₂ = d(u/v). Multiplying them eliminates u and v, giving d = √(d₁ · d₂).',
  },
  {
    id: 5,
    question: 'Why must the slit-to-eyepiece distance D be greater than 4f in the displacement method?',
    answer:
      'From the thin-lens equation 1/u + 1/(D − u) = 1/f, the quadratic u² − Du + fD = 0 has two distinct real roots only when its discriminant D² − 4fD > 0, which requires D > 4f.',
  },
  {
    id: 6,
    question: 'What happens to the fringe width β if white light replaces monochromatic sodium light?',
    answer:
      'With white light, only the central fringe at zero path difference is bright white. On either side, a few coloured fringes appear because each wavelength has a different fringe width (β ∝ λ), and farther away the colours overlap into uniform white illumination.',
  },
  {
    id: 7,
    question: 'Why is the wavelength calculated from the slope of fringe position versus fringe number instead of one pair of adjacent fringes?',
    answer:
      'Adjacent fringes are only a fraction of a millimetre apart, so reading a single gap introduces large relative error. Fitting a straight line across several fringe numbers averages out random micrometer errors and gives a much more accurate value of fringe width β.',
  },
  {
    id: 8,
    question: 'How does moving the eyepiece farther away from the slit affect the interference fringes?',
    answer:
      'Increasing D increases the fringe width proportionally (β = λD/d), making the fringes wider and easier to measure, though their brightness decreases slightly as the beam spreads over a larger area.',
  },
];

export const BIPRISM_REPORT: LabReportContent = {
  objective: BIPRISM_TEXTS.objective,
  theory: [
    'When monochromatic light from a narrow illuminated vertical slit S falls symmetrically on a Fresnel biprism, the upper and lower halves refract the beam slightly in opposite directions, producing two coherent virtual images S₁ and S₂ separated by a small distance d.',
    'In the overlapping region of the two beams at a distance D from the slit, equally spaced alternate bright and dark interference fringes are formed with fringe width β = λD / d.',
    'To determine the inaccessible virtual separation d without disturbing the slit or eyepiece, a convex lens of focal length f (with D > 4f) is placed between the biprism and eyepiece. At two conjugate positions, sharp magnified (d₁) and diminished (d₂) images of S₁ and S₂ are formed in the eyepiece plane, giving d = √(d₁ · d₂) and λ = β·d / D.',
  ],
  formula: 'λ = β · d / D,   where d = √(d₁ · d₂)',
  apparatus: [
    'Optical bench with centimetre scale and four levelled uprights',
    'Monochromatic light source (Sodium vapour lamp)',
    'Adjustable narrow vertical slit',
    'Fresnel biprism mounted on a rotating holder',
    'Convex lens of known short focal length (f = 20 cm)',
    'Ramsden eyepiece fitted with a micrometer screw (least count 0.01 mm)',
  ],
  procedure: [
    'Level the optical bench and mount the slit, biprism, and eyepiece upright at the same optical height.',
    'Switch on the monochromatic lamp, illuminate the narrow slit, and rotate the biprism slightly in its own plane until sharp, high-contrast vertical interference fringes appear in the eyepiece.',
    'Record the bench positions of the slit (x_s) and eyepiece (x_e) to obtain D = x_e − x_s.',
    'Traverse the micrometer cross-wire in one direction across the fringe pattern and record the micrometer reading x_n for several distinct bright fringe numbers n.',
    'Without moving the slit, biprism, or eyepiece, insert the convex lens (with D > 4f) between the biprism and eyepiece.',
    'Move the lens closer to the biprism until two sharp magnified slit images appear in the eyepiece; measure their separation d₁ with the micrometer.',
    'Move the lens closer to the eyepiece until two sharp diminished slit images appear; measure their separation d₂ with the micrometer.',
    'Plot fringe position x_n against fringe number n, determine fringe width β from the straight-line slope, compute d = √(d₁ · d₂), and calculate wavelength λ = β · d / D.',
  ],
  discussion: [
    'The linear plot of fringe position versus fringe number confirms that interference fringes produced by a Fresnel biprism are equally spaced.',
    'Using the conjugate displacement method eliminates the need to measure the distance from the virtual sources to the lens directly, minimizing alignment error in d.',
    'Small discrepancies from the standard wavelength usually arise from micrometer backlash, slight non-parallelism of the slit and biprism edge, or parallax when aligning the cross-wire.',
  ],
  precautions: BIPRISM_TEXTS.precautions,
};
