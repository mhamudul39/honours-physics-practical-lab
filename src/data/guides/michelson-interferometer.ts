import type { ExperimentLearningGuide } from '../guideShared';

const michelsonInterferometerGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'mi-source',
      partKey: 'lightSource',
      banglaName: 'Monochromatic Light Source',
      englishName: 'Monochromatic Light Source',
      whatItDoes:
        'Provides coherent single-wavelength light (λ) so high-contrast circular interference fringes remain visible over large mirror displacements.',
      howToUse:
        'Switch ON the lamp or laser only after aligning the interferometer arms, and place a diffusing ground glass if using a narrow laser beam.',
      commonMistakes:
        'Switching sources partway through an observation set without starting a fresh table.',
      beforeStarting:
        'Confirm the light source starts switched OFF and faces the beam splitter along the optical axis.',
    },
    {
      id: 'mi-bs',
      partKey: 'beamSplitter',
      banglaName: 'Beam Splitter (BS) & Compensating Plate (CP)',
      englishName: 'Beam Splitter (BS) & Compensating Plate (CP)',
      whatItDoes:
        'The 45° half-silvered beam splitter divides the incident wave into two equal-amplitude beams; the parallel compensating plate equalizes glass path length in both arms.',
      howToUse:
        'Keep both optical plates untouched, dust-free, and rigidly mounted at 45° to the incident beam.',
      commonMistakes:
        'Touching the semi-silvered face or misaligning the compensating plate angle.',
      beforeStarting:
        'Verify both glass plates are clean and seated securely in their 45° holders.',
    },
    {
      id: 'mi-m2',
      partKey: 'fixedMirror',
      banglaName: 'Fixed Mirror M₂ (Tilt Screws)',
      englishName: 'Fixed Mirror M₂ (Tilt Screws)',
      whatItDoes:
        'Reflects the transmitted arm back to the beam splitter and has fine rear tilt screws to make M₂ optically perpendicular to M₁.',
      howToUse:
        'Adjust M₂ tilt screws gently until the interference rings are concentric and centred in the field of view, then leave M₂ undisturbed during counting.',
      commonMistakes:
        'Bumping the M₂ tilt screws during mirror M₁ translation, which shifts the fringe centre.',
      beforeStarting:
        'Check that M₂ is firmly locked once circular fringes are centred.',
    },
    {
      id: 'mi-m1',
      partKey: 'movableMirror',
      banglaName: 'Movable Mirror M₁ & Micrometer Screw',
      englishName: 'Movable Mirror M₁ & Micrometer Screw',
      whatItDoes:
        'Translates mirror M₁ smoothly along precision guide rails by measured distance d (μm), changing the optical path difference by 2d.',
      howToUse:
        'Always advance the micrometer screw in one direction to avoid backlash and read the displacement d directly in micrometres.',
      commonMistakes:
        'Reversing the micrometer screw during a run or advancing too rapidly to count individual fringes.',
      beforeStarting:
        'Rotate the micrometer forward slightly to take up backlash before zeroing your count.',
    },
    {
      id: 'mi-screen',
      partKey: 'viewingScreen',
      banglaName: 'Observation Screen & Reference Crosswire',
      englishName: 'Observation Screen & Reference Crosswire',
      whatItDoes:
        'Displays the concentric circular Haidinger interference fringes against a fixed reference mark for accurate fringe counting.',
      howToUse:
        'Fix your eye on the central crosswire and increment the count each time a complete bright ring emerges from or crosses the mark.',
      commonMistakes:
        'Recording a displacement when the reference crosswire sits halfway between bright and dark bands.',
      beforeStarting:
        'Verify the crosswire is sharp and centred over the concentric fringe bullseye.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect and level the interferometer optical base',
      instruction:
        'Place the Michelson interferometer on a steady, vibration-free bench. Check that the beam splitter (BS), compensating plate (CP), fixed mirror M₂, and movable mirror M₁ are clean and aligned.',
      highlightPartKey: 'beamSplitter',
    },
    {
      stepNumber: 2,
      title: 'Switch ON the monochromatic source',
      instruction:
        'Switch ON the monochromatic light source and verify the split beams strike the centres of both fixed mirror M₂ and movable mirror M₁.',
      simulationNote: 'Click the light source power toggle below to switch the source ON.',
      highlightPartKey: 'lightSource',
    },
    {
      stepNumber: 3,
      title: 'Verify concentric circular fringes on the screen',
      instruction:
        'Observe the interference pattern on the viewing screen. Adjust fixed mirror M₂ tilt screws if needed so concentric circular Haidinger fringes centre cleanly on the reference crosswire.',
      highlightPartKey: 'fixedMirror',
    },
    {
      stepNumber: 4,
      title: 'Eliminate backlash and establish the zero mark',
      instruction:
        'Turn the movable mirror M₁ micrometer screw slowly in one forward direction until a bright fringe sits squarely on the central reference mark, and note the starting position.',
      highlightPartKey: 'movableMirror',
    },
    {
      stepNumber: 5,
      title: 'Displace mirror M₁ and count fringes N',
      instruction:
        'Advance the micrometer screw smoothly in the same direction while counting N complete fringes (e.g., 20 fringes) passing the central mark. Stop on a bright fringe centre and record (N, d).',
      simulationNote: 'Use the micrometer slider or fringe-step buttons to displace M₁ and record your reading.',
      highlightPartKey: 'viewingScreen',
    },
    {
      stepNumber: 6,
      title: 'Record multiple distinct mirror displacements',
      instruction:
        'Without changing the light source or reversing the screw, record at least 3 to 6 distinct displacements (such as N = 20, 40, 60, 80, 100 fringes) into the observation table.',
      simulationNote: 'Add at least 3 distinct (N, d) rows to the table below.',
      highlightPartKey: 'movableMirror',
    },
    {
      stepNumber: 7,
      title: 'Plot displacement d versus fringe count N',
      instruction:
        'Plot mirror displacement d (μm) on the vertical axis against fringe count N on the horizontal axis and find the slope dd / dN of the best-fit straight line.',
      highlightPartKey: 'viewingScreen',
    },
    {
      stepNumber: 8,
      title: 'Compute wavelength λ = 2 × slope and switch OFF',
      instruction:
        'Multiply the slope (μm/fringe) by 2000 to obtain λ in nanometres, check agreement with row-by-row 2d/N and the standard source wavelength, and switch OFF the light source.',
      highlightPartKey: 'lightSource',
    },
  ],
};

export default michelsonInterferometerGuide;
