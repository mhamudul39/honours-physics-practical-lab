import type { ExperimentLearningGuide } from '../guideShared';

const singleSlitDiffractionGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'ssd-source',
      partKey: 'lightSource',
      banglaName: 'Monochromatic Light Source',
      englishName: 'Monochromatic Light Source',
      whatItDoes:
        'Emits a narrow, coherent monochromatic beam of single wavelength λ to illuminate the single slit uniformly.',
      howToUse:
        'Switch the source ON only after aligning the bench, and verify that the beam strikes the slit centre perpendicularly.',
      commonMistakes:
        'Looking directly along the beam axis or leaving the source ON when adjusting the slit jaws.',
      beforeStarting:
        'Confirm the light source starts switched OFF and sits firmly locked on the optical bench rider.',
    },
    {
      id: 'ssd-slit',
      partKey: 'singleSlit',
      banglaName: 'Adjustable Single Slit (a)',
      englishName: 'Adjustable Single Slit (a)',
      whatItDoes:
        'A narrow vertical rectangular aperture of known width a (0.10–0.60 mm) that diffracts the incident plane wavefront.',
      howToUse:
        'Set the desired slit width a using its calibrated micrometer drum and keep the slit vertical and parallel to the screen.',
      commonMistakes:
        'Changing the slit width partway through a series of order readings without starting a new observation table.',
      beforeStarting:
        'Inspect the slit edges for dust or burrs and note the exact slit width a in millimetres.',
    },
    {
      id: 'ssd-bench',
      partKey: 'opticalBench',
      banglaName: 'Optical Bench & Metre Scale (D)',
      englishName: 'Optical Bench & Metre Scale (D)',
      whatItDoes:
        'Provides a rigid straight rail and linear scale to keep the source, slit, and screen coaxial and measure separation D accurately.',
      howToUse:
        'Read the slit rider and screen rider positions on the bench scale and subtract to obtain the exact slit-to-screen distance D.',
      commonMistakes:
        'Reading the rider edge instead of its index mark or forgetting to check for bench index error.',
      beforeStarting:
        'Level the optical bench and verify that D is large enough (0.50–2.00 m) to produce well-separated minima.',
    },
    {
      id: 'ssd-screen',
      partKey: 'diffractionScreen',
      banglaName: 'Diffraction Screen & Scale',
      englishName: 'Diffraction Screen & Scale',
      whatItDoes:
        'Displays the Fraunhofer intensity distribution—a wide central bright band flanked symmetrically by dark minima (m = ±1, ±2, ±3...).',
      howToUse:
        'Keep the screen perpendicular to the bench axis in a dimly lit room so higher-order dark minima remain easy to identify.',
      commonMistakes:
        'Confusing the edge of the central bright peak with the centre of the m = 1 dark minimum.',
      beforeStarting:
        'Ensure the screen surface is clean and centred vertically on the optical axis.',
    },
    {
      id: 'ssd-eyepiece',
      partKey: 'micrometerEyepiece',
      banglaName: 'Micrometer Eyepiece & Crosswire',
      englishName: 'Micrometer Eyepiece & Crosswire',
      whatItDoes:
        'Tracks along the diffraction pattern with fine precision to measure left (x_L) and right (x_R) dark minimum positions in millimetres.',
      howToUse:
        'Focus the eyepiece on the vertical crosswire first, then traverse across the screen in one direction to set the crosswire at the centre of each dark minimum.',
      commonMistakes:
        'Reversing the micrometer screw back and forth (introducing backlash) or measuring only one side of the central maximum.',
      beforeStarting:
        'Verify the crosswire is sharply focused and moves smoothly across both sides of x = 0.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Level the optical bench and align components',
      instruction:
        'Place the monochromatic source, single-slit holder, and viewing screen with micrometer eyepiece along the optical bench at the same vertical height.',
      highlightPartKey: 'opticalBench',
    },
    {
      stepNumber: 2,
      title: 'Set slit width a and measure distance D',
      instruction:
        'Adjust the single slit to a known width a (typically 0.20–0.35 mm) and set the slit-to-screen distance D (typically 1.00–1.50 m). Record both constants clearly.',
      simulationNote: 'Enter slit width a (mm) and choose screen distance D (m) in the controls below.',
      highlightPartKey: 'singleSlit',
    },
    {
      stepNumber: 3,
      title: 'Switch ON the light source and inspect the pattern',
      instruction:
        'Switch ON the monochromatic light source in a darkened lab. Verify a bright central band twice as wide as the side fringes, with symmetric dark minima on both sides.',
      simulationNote: 'Click the source power toggle to switch the monochromatic source ON.',
      highlightPartKey: 'lightSource',
    },
    {
      stepNumber: 4,
      title: 'Measure the m = 1 dark minimum on both sides',
      instruction:
        'Move the micrometer eyepiece crosswire to the centre of the first dark minimum on the left (x_L) and then on the right (x_R), computing the symmetric half-distance x₁ = (x_R − x_L) / 2.',
      simulationNote: 'Use the eyepiece slider or Seek Minimum m = 1 button, then record the reading.',
      highlightPartKey: 'micrometerEyepiece',
    },
    {
      stepNumber: 5,
      title: 'Record dark minima for orders m = 2, 3, 4, 5',
      instruction:
        'Keeping slit width a and distance D strictly fixed, repeat the symmetric dark-minimum measurement for at least three to five distinct orders (m = 1, 2, 3, ...).',
      simulationNote: 'Align and record at least 3 distinct dark minimum orders into the table.',
      highlightPartKey: 'diffractionScreen',
    },
    {
      stepNumber: 6,
      title: 'Plot x_m versus order m',
      instruction:
        'Plot the mean minimum distance x_m (mm) on the vertical axis against integer order m on the horizontal axis and draw the best-fit straight line across your recorded orders.',
      highlightPartKey: 'diffractionScreen',
    },
    {
      stepNumber: 7,
      title: 'Determine wavelength λ and percentage error',
      instruction:
        'From the graph slope (dx_m / dm = λ D / a), calculate λ = slope × a / D in nanometres, verify against a sin θ = m λ for each row, and compare with the standard source wavelength.',
      highlightPartKey: 'singleSlit',
    },
    {
      stepNumber: 8,
      title: 'Switch OFF the source and verify precautions',
      instruction:
        'Switch OFF the monochromatic light source when finished and double-check that all recorded readings used a single consistent pair of constants (a, D).',
      highlightPartKey: 'lightSource',
    },
  ],
};

export default singleSlitDiffractionGuide;
