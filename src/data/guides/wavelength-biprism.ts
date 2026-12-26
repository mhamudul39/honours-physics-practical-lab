import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'bp-light-source',
      partKey: 'lightSource',
      banglaName: 'Monochromatic Light Source (Sodium / Mercury / Helium Lamp)',
      englishName: 'Monochromatic Light Source (Sodium / Mercury / Helium Lamp)',
      whatItDoes:
        'Illuminates the narrow vertical slit with single-wavelength light so Fresnel’s biprism produces sharp, evenly spaced bright and dark interference fringes.',
      howToUse:
        'Switch the lamp ON only after placing the optical bench uprights roughly in line, and allow the lamp to reach steady brightness before measuring fringe positions.',
      commonMistakes:
        'Using broad white light for fringe-width measurement, which produces only a few colored fringes instead of many sharp monochromatic fringes.',
      beforeStarting:
        'Keep the light source switched OFF while mounting and checking the slit, biprism, and eyepiece uprights.',
    },
    {
      id: 'bp-slit',
      partKey: 'slit',
      banglaName: 'Adjustable Narrow Vertical Slit',
      englishName: 'Adjustable Narrow Vertical Slit',
      whatItDoes:
        'Creates a narrow, spatially coherent line source of light that is split into two coherent virtual sources S₁ and S₂ by the Fresnel biprism.',
      howToUse:
        'Adjust the micrometer jaws until the slit is narrow and strictly vertical, parallel to the refracting edge of the biprism.',
      commonMistakes:
        'Making the slit too wide or tilted relative to the biprism edge, which washes out interference fringe contrast.',
      beforeStarting:
        'Inspect the slit jaws for dust and confirm the slit stands vertically at the optical axis height.',
    },
    {
      id: 'bp-biprism',
      partKey: 'biprism',
      banglaName: 'Fresnel Biprism on Rotatable Upright',
      englishName: 'Fresnel Biprism on Rotatable Upright',
      whatItDoes:
        'Two acute-angled prisms joined base-to-base (obtuse angle nearly 179°) that refract light from the slit into two coherent virtual sources S₁ and S₂ separated by distance d.',
      howToUse:
        'Mount the biprism upright close to the slit (about 15 cm away) and rotate its tangent screw slightly until its refracting edge is strictly parallel to the vertical slit.',
      commonMistakes:
        'Placing the biprism too far from the slit or leaving its refracting edge tilted, which blurs or disappears the interference fringes.',
      beforeStarting:
        'Clean the glass faces gently with lens paper and align the optical axis through the central edge.',
    },
    {
      id: 'bp-convex-lens',
      partKey: 'convexLens',
      banglaName: 'Convex Lens (f = 20 cm) for Displacement Method',
      englishName: 'Convex Lens (f = 20 cm) for Displacement Method',
      whatItDoes:
        'Placed between the biprism and eyepiece during Step 2 to form two sharp conjugate images of the virtual sources S₁ and S₂—magnified (d₁) at Position 1 and diminished (d₂) at Position 2.',
      howToUse:
        'Keep the slit-to-eyepiece distance D strictly greater than 4f (80 cm), insert the lens without disturbing the slit or biprism, and measure separations d₁ and d₂ at the two sharp focus positions.',
      commonMistakes:
        'Moving the slit, biprism, or eyepiece between Step 1 and Step 2, which invalidates d = √(d₁ · d₂) for the recorded distance D.',
      beforeStarting:
        'Keep the convex lens removed from the bench during Step 1 while measuring fringe width β.',
    },
    {
      id: 'bp-eyepiece',
      partKey: 'eyepiece',
      banglaName: 'Ramsden Eyepiece with Micrometer Screw (LC = 0.01 mm)',
      englishName: 'Ramsden Eyepiece with Micrometer Screw (LC = 0.01 mm)',
      whatItDoes:
        'Magnifies the interference fringes in Step 1 and the conjugate virtual-source images in Step 2, measuring transverse positions x_n and separations d₁, d₂ to 0.01 mm.',
      howToUse:
        'Focus the eyepiece on the cross-wire first, then translate the micrometer drum steadily in one direction to avoid screw backlash.',
      commonMistakes:
        'Reversing the micrometer screw between successive fringe readings, which introduces backlash error into β.',
      beforeStarting:
        'Note the bench scale position of the eyepiece upright so the slit-to-eyepiece distance D is accurately recorded.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Level the optical bench and set upright heights',
      instruction:
        'Place the slit, Fresnel biprism, and micrometer eyepiece uprights on the optical bench at the same optical axis height with the light source switched OFF.',
      highlightPartKey: 'slit',
    },
    {
      stepNumber: 2,
      title: 'Set slit-to-eyepiece distance D greater than 4f',
      instruction:
        'Position the slit and eyepiece uprights so their separation D exceeds four times the convex lens focal length (for f = 20 cm, set D ≥ 90 cm) and record D in cm.',
      highlightPartKey: 'eyepiece',
    },
    {
      stepNumber: 3,
      title: 'Switch ON the monochromatic lamp and align the slit parallel to the biprism',
      instruction:
        'Turn ON the monochromatic light source and adjust the biprism tangent screw until its refracting edge is strictly parallel to the narrow vertical slit, producing crisp vertical fringes in the eyepiece.',
      highlightPartKey: 'lightSource',
    },
    {
      stepNumber: 4,
      title: 'Verify sharp interference fringes without parallax',
      instruction:
        'Focus the Ramsden eyepiece cleanly on the cross-wire and interference bands so moving your eye slightly causes no shift between the cross-wire and the bright fringes.',
      highlightPartKey: 'biprism',
    },
    {
      stepNumber: 5,
      title: 'Record micrometer positions x_n across multiple bright fringes',
      instruction:
        'Turn the micrometer screw steadily in one direction, align the vertical cross-wire on the center of at least three distinct bright fringes (such as n = 0, 2, 4, 6, 8), and record each position x_n in mm.',
      highlightPartKey: 'eyepiece',
    },
    {
      stepNumber: 6,
      title: 'Insert the convex lens without disturbing slit, biprism, or eyepiece',
      instruction:
        'Keep the slit, biprism, and eyepiece strictly clamped at distance D, and mount the convex lens (f = 20 cm) on an upright between the biprism and the eyepiece.',
      highlightPartKey: 'convexLens',
    },
    {
      stepNumber: 7,
      title: 'Measure magnified virtual-source separation d₁ at Conjugate Position 1',
      instruction:
        'Slide the convex lens closer to the biprism until two sharp magnified slit images appear in the eyepiece, and measure their separation d₁ with the micrometer.',
      highlightPartKey: 'convexLens',
    },
    {
      stepNumber: 8,
      title: 'Measure diminished virtual-source separation d₂ at Conjugate Position 2',
      instruction:
        'Slide the convex lens closer to the eyepiece until two sharp diminished slit images appear, measure their separation d₂, and compute d = √(d₁ · d₂).',
      highlightPartKey: 'convexLens',
    },
    {
      stepNumber: 9,
      title: 'Plot x_n vs n and calculate wavelength λ = β d / D',
      instruction:
        'Plot fringe position x_n (mm) against fringe order n to obtain the slope β (mm), convert D to mm, compute λ = (β · d / D) × 10⁶ nm, and switch the lamp OFF.',
      highlightPartKey: 'lightSource',
    },
  ],
};

export default guide;
