import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'spec-lamp-slit',
      partKey: 'collimator',
      banglaName: 'Monochromatic Lamp & Adjustable Slit',
      englishName: 'Monochromatic Lamp & Adjustable Slit',
      whatItDoes:
        'Illuminates the narrow vertical entrance slit at the front of the collimator so the spectrometer forms a crisp, bright vertical spectral line for accurate cross-wire alignment.',
      howToUse:
        'Switch the lamp ON once the optical parts are ready, and keep the slit narrow enough to give a razor-sharp vertical line without losing brightness.',
      commonMistakes:
        'Making the slit too wide, which turns the fine vertical line into a broad band and reduces angular reading accuracy.',
      beforeStarting:
        'Ensure the lamp switch is OFF while inspecting the slit jaws and optical alignment.',
    },
    {
      id: 'spec-collimator-tube',
      partKey: 'collimator',
      banglaName: 'Collimator Tube & Achromatic Lens',
      englishName: 'Collimator Tube & Achromatic Lens',
      whatItDoes:
        'Holds the entrance slit at the exact focal plane of an achromatic convex lens so diverging light from the slit emerges as a clean parallel beam toward the prism table.',
      howToUse:
        'After focusing the telescope for parallel rays, point the telescope straight into the collimator and slide the collimator draw-tube until the slit image appears sharpest with zero parallax.',
      commonMistakes:
        'Adjusting the collimator before the telescope is focused for infinity, leaving both tubes out of parallel-ray alignment.',
      beforeStarting:
        'Check that the collimator tube is locked firmly on the spectrometer base.',
    },
    {
      id: 'spec-prism-table',
      partKey: 'prismTable',
      banglaName: 'Circular Prism Table & Three Levelling Screws',
      englishName: 'Circular Prism Table & Three Levelling Screws',
      whatItDoes:
        'Supports the glass prism or diffraction grating at the exact rotational centre of the spectrometer and can be tilted finely with three thumbscrews underneath.',
      howToUse:
        'Turn the three levelling screws gently in small steps until the prism table top lies strictly horizontal and perpendicular to the vertical rotation axis.',
      commonMistakes:
        'Turning all three levelling screws unevenly or forcing a tight screw, which jams the threads or tilts the table excessively.',
      beforeStarting:
        'Wipe dust off the brass table top so the spirit level rests flat.',
    },
    {
      id: 'spec-spirit-level',
      partKey: 'prismTable',
      banglaName: 'Bubble Spirit Level',
      englishName: 'Bubble Spirit Level',
      whatItDoes:
        'Detects tiny tilts along two perpendicular directions on the prism table so you can bring the optical plane accurately level.',
      howToUse:
        'Place the spirit level first along the line joining two levelling screws and centre the bubble; then rotate it 90° toward the third screw and centre the bubble again.',
      commonMistakes:
        'Levelling along only one axis and forgetting to check the perpendicular direction.',
      beforeStarting:
        'Place the spirit level gently near the centre of the prism table.',
    },
    {
      id: 'spec-telescope',
      partKey: 'telescope',
      banglaName: 'Astronomical Telescope, Eyepiece & Cross-Wires',
      englishName: 'Astronomical Telescope, Eyepiece & Cross-Wires',
      whatItDoes:
        'Rotates around the central axis to receive parallel rays from the collimator or prism and focus them sharply onto fine cross-wires inside the Ramsden eyepiece.',
      howToUse:
        'First slide the eyepiece alone until the cross-wires are razor-sharp against a bright background. Next point the telescope at a distant object and adjust the objective focus knob until the distant image is sharp with no parallax.',
      commonMistakes:
        'Forgetting to focus the eyepiece on the cross-wires first, which makes every subsequent slit alignment blurry and strains the eye.',
      beforeStarting:
        'Loosen the telescope clamping screw gently before rotating the arm.',
    },
    {
      id: 'spec-vernier-scale',
      partKey: 'vernierScale',
      banglaName: 'Circular Main Scale & Vernier Window (VC = 1′)',
      englishName: 'Circular Main Scale & Vernier Window (VC = 1′)',
      whatItDoes:
        'Measures the telescope angular position around the full 360° circle to 1 arcminute precision. Each main-scale division equals 30′ (0.5°), and 30 vernier divisions span 29 main-scale divisions.',
      howToUse:
        'Read the last main-scale mark just to the left of the vernier 0 mark (MSR), then find the single vernier division (0–29) that aligns best with any main-scale line (VSR). Total angle = MSR + VSR × 1′.',
      commonMistakes:
        'Forgetting to add 30′ when the vernier zero sits past a half-degree mark, or reading the vernier line next to the zero instead of the best coinciding line.',
      beforeStarting:
        'Check the main scale graduation spacing (30′ per division) and verify VC = 30′ / 30 = 1′.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the spectrometer with the lamp OFF and check scale markings',
      instruction:
        'Keep the monochromatic lamp OFF while examining the collimator, prism table, telescope, and circular brass scale. Verify that each main-scale division equals 30 arcminutes (0.5°) and that 30 vernier divisions coincide with 29 main-scale divisions, giving Vernier Constant VC = 1′.',
      highlightPartKey: 'vernierScale',
    },
    {
      stepNumber: 2,
      title: 'Focus the Ramsden eyepiece on the cross-wires first',
      instruction:
        'Point the telescope toward a softly lit plain surface and slide the eyepiece tube in or out until the cross-wires appear completely black and razor-sharp without straining your eye.',
      highlightPartKey: 'telescope',
    },
    {
      stepNumber: 3,
      title: 'Focus the telescope for parallel rays (distant object method)',
      instruction:
        'Aim the telescope at a distant object outside the laboratory window and turn the rack-and-pinion objective focus knob until the distant image is crisp on the cross-wires with zero parallax when you move your eye slightly.',
      highlightPartKey: 'telescope',
    },
    {
      stepNumber: 4,
      title: 'Switch the lamp ON and align the collimator for parallel rays',
      instruction:
        'Switch the monochromatic lamp ON in front of the narrow vertical slit. Bring the telescope in line with the collimator and adjust only the collimator draw-tube until the vertical slit image becomes razor-sharp on the cross-wires.',
      highlightPartKey: 'collimator',
    },
    {
      stepNumber: 5,
      title: 'Level the prism table in two perpendicular directions',
      instruction:
        'Place the spirit level across two levelling screws on the prism table and adjust them to centre the bubble. Turn the spirit level 90° toward the third levelling screw and adjust it until the bubble stays centred in all orientations.',
      highlightPartKey: 'prismTable',
    },
    {
      stepNumber: 6,
      title: 'Determine Main Scale Reading (MSR) at the vernier zero mark',
      instruction:
        'Rotate the telescope to a chosen angle and inspect the vernier window. Note the main-scale degree and half-degree (30′) mark lying immediately before the vernier 0 line to obtain MSR.',
      highlightPartKey: 'vernierScale',
    },
    {
      stepNumber: 7,
      title: 'Find Vernier Scale Coincidence (VSR) and calculate total angle',
      instruction:
        'Scan along the 30 vernier divisions to locate the single division that forms a straight continuous line with a main-scale division. Multiply that division number by VC = 1′ and add it to MSR to obtain the total angle.',
      highlightPartKey: 'vernierScale',
    },
    {
      stepNumber: 8,
      title: 'Repeat across at least three distinct angular positions and switch lamp OFF',
      instruction:
        'Take vernier readings at three or more distinct telescope positions around the circular scale, check reading accuracy against the true positions, plot observed versus true angles, and switch the lamp OFF.',
      highlightPartKey: 'collimator',
    },
  ],
};

export default guide;
