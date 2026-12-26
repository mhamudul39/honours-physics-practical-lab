import type { ExperimentLearningGuide } from '../guideShared';

const youngsDoubleSlitGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'yds-source',
      partKey: 'lightSource',
      banglaName: 'Monochromatic Light Source',
      englishName: 'Monochromatic Light Source',
      whatItDoes:
        'Provides single-wavelength illumination (such as a sodium vapour lamp, He–Ne gas laser, or filtered mercury lamp) so interference fringes stay sharp and well-separated.',
      howToUse:
        'Keep the lamp switched OFF while aligning the uprights mechanically, then turn it ON and allow brightness to stabilize before taking micrometer readings.',
      commonMistakes:
        'Using white light instead of monochromatic light, which washes out higher-order fringes after the first few colored bands.',
      beforeStarting:
        'Confirm the source power switch starts OFF and the lamp aperture is centered on the optical axis.',
    },
    {
      id: 'yds-single-slit',
      partKey: 'singleSlit',
      banglaName: 'Narrow Single Slit (S)',
      englishName: 'Narrow Single Slit (S)',
      whatItDoes:
        'Converts extended lamp light into a spatially coherent cylindrical wavefront that illuminates both slits of the double slit in phase.',
      howToUse:
        'Adjust the slit jaws to a narrow, uniform opening and rotate the holder until it is strictly parallel to the double-slit pair.',
      commonMistakes:
        'Opening the single slit too wide, which destroys spatial coherence and lowers fringe contrast dramatically.',
      beforeStarting:
        'Check that the slit edges are clean, dust-free, and vertical.',
    },
    {
      id: 'yds-double-slit',
      partKey: 'doubleSlit',
      banglaName: 'Double Slit (S₁, S₂)',
      englishName: 'Double Slit (S₁, S₂)',
      whatItDoes:
        'Splits the incident coherent wavefront into two parallel secondary sources separated by distance d, producing overlapping waves that interfere at the eyepiece.',
      howToUse:
        'Measure or verify the slit center-to-center separation d with a travelling microscope before mounting the slide perpendicular to the optical bench.',
      commonMistakes:
        'Tilting the double-slit slide or misreading d in centimeters instead of millimeters during calculation.',
      beforeStarting:
        'Verify the double-slit slide is seated squarely in its upright and its separation d is noted accurately.',
    },
    {
      id: 'yds-bench',
      partKey: 'opticalBench',
      banglaName: 'Graduated Optical Bench',
      englishName: 'Graduated Optical Bench',
      whatItDoes:
        'Rigid graduated rail that holds every optical upright coaxially and allows direct measurement of the slit-to-eyepiece distance D.',
      howToUse:
        'Slide the eyepiece upright to a convenient distance D (typically 80–140 cm from the double slit) and read both upright index marks carefully.',
      commonMistakes:
        'Measuring D from the single slit instead of from the double-slit plane to the eyepiece cross-wire plane.',
      beforeStarting:
        'Check that the optical bench is level and all upright clamping screws lock firmly.',
    },
    {
      id: 'yds-eyepiece',
      partKey: 'eyepiece',
      banglaName: 'Micrometer Eyepiece',
      englishName: 'Micrometer Eyepiece (Travelling Microscope)',
      whatItDoes:
        'Views the magnified vertical interference fringes alongside a fine cross-wire and measures transverse fringe positions x_n to 0.01 mm precision.',
      howToUse:
        'Focus the eyepiece onto the cross-wire first, then slide the carriage smoothly in one direction to align the vertical cross-wire on successive bright fringe centers.',
      commonMistakes:
        'Reversing the micrometer screw mid-series (introducing backlash error) or recording a dark minimum instead of a bright maximum.',
      beforeStarting:
        'Verify smooth micrometer travel and note its least count (0.01 mm).',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Level and Align the Optical Bench',
      instruction:
        'Place the light source, single slit, double-slit upright, and micrometer eyepiece along the optical bench at equal height so the optical axis passes straight through the center of each aperture.',
      simulationNote:
        'Inspect the optical bench layout above with the lamp switched OFF before powering on.',
      highlightPartKey: 'opticalBench',
    },
    {
      stepNumber: 2,
      title: 'Switch On the Monochromatic Light Source',
      instruction:
        'Switch on the monochromatic lamp and verify that a bright vertical band of light falls symmetrically across the single slit and double slit.',
      simulationNote:
        'Toggle Source Power ON and select your monochromatic lamp in the controls below.',
      highlightPartKey: 'lightSource',
    },
    {
      stepNumber: 3,
      title: 'Set and Verify Slit Separation d',
      instruction:
        'Check the center-to-center separation d between slits S₁ and S₂ (measured beforehand with a travelling microscope) and make sure the single slit is parallel to both slits for sharp fringes.',
      simulationNote:
        'Enter the slit separation d (in mm) in the controls; keep it fixed during a complete fringe series.',
      highlightPartKey: 'doubleSlit',
    },
    {
      stepNumber: 4,
      title: 'Measure Slit-to-Eyepiece Distance D',
      instruction:
        'Position the micrometer eyepiece upright at a suitable distance D (for example, 100 cm) from the double slit so that multiple bright fringes are clearly separated in the field of view.',
      simulationNote:
        'Adjust the slit-to-eyepiece distance D slider and verify D on the optical bench scale.',
      highlightPartKey: 'opticalBench',
    },
    {
      stepNumber: 5,
      title: 'Focus Eyepiece and Align Cross-Wire on a Bright Fringe',
      instruction:
        'Look through the micrometer eyepiece, focus the vertical cross-wire sharply without parallax, and turn the micrometer screw in one direction until the cross-wire sits squarely at the center of a bright fringe.',
      simulationNote:
        'Move the micrometer screw slider or fine 0.01 mm buttons until the reticle indicator confirms Bright Fringe Centered.',
      highlightPartKey: 'eyepiece',
    },
    {
      stepNumber: 6,
      title: 'Record Several Distinct Bright Fringe Positions',
      instruction:
        'Note the bright fringe order n and micrometer reading x_n (mm), then advance the micrometer in the same direction to measure at least 3 to 6 distinct bright fringes (for example n = −1, 0, +1, +2, +3).',
      simulationNote:
        'Click Record Fringe Position for at least 3 distinct bright fringe orders; duplicate orders are refused automatically.',
      highlightPartKey: 'eyepiece',
    },
    {
      stepNumber: 7,
      title: 'Plot x_n vs n and Extract Fringe Width β',
      instruction:
        'Plot measured bright fringe position x_n (mm) against integer fringe order n. Draw the best-fit straight line and determine the fringe width β from its slope Δx / Δn.',
      simulationNote:
        'Check the live Fringe Position vs Fringe Order graph below to confirm linearity and read slope β.',
      highlightPartKey: 'eyepiece',
    },
    {
      stepNumber: 8,
      title: 'Calculate Wavelength λ and Percentage Error',
      instruction:
        'Substitute the graphical slope β, slit separation d, and distance D into λ = βd / D (converting units consistently to nanometers) and compare your value with the standard wavelength of the source.',
      simulationNote:
        'Review the unlocked Step-by-Step Calculation and Result cards once 3+ distinct fringes are recorded.',
      highlightPartKey: 'doubleSlit',
    },
  ],
};

export default youngsDoubleSlitGuide;
