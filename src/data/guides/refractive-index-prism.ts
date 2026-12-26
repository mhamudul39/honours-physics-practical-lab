import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'prism-light-source',
      partKey: 'lightSource',
      banglaName: 'Monochromatic Light Source (Sodium / Mercury Lamp)',
      englishName: 'Monochromatic Light Source (Sodium / Mercury Lamp)',
      whatItDoes:
        'Provides bright single-wavelength light (such as Sodium Yellow 589.3 nm or Mercury Green 546.1 nm) so the prism produces a single sharp, un-dispersed spectral line for accurate minimum deviation measurement.',
      howToUse:
        'Switch the lamp ON after the prism and spectrometer are in place, and select a single wavelength before measuring minimum deviation.',
      commonMistakes:
        'Measuring with unfiltered broad white light when a single sharp spectral line is required for exact refractive index determination.',
      beforeStarting:
        'Keep the lamp switched OFF while placing and positioning the glass prism.',
    },
    {
      id: 'prism-collimator',
      partKey: 'collimator',
      banglaName: 'Collimator with Narrow Vertical Slit',
      englishName: 'Collimator with Narrow Vertical Slit',
      whatItDoes:
        'Directs a clean parallel beam of monochromatic light onto the refracting faces of the glass prism.',
      howToUse:
        'Keep the slit narrow and strictly vertical so both reflected slit images (in Step 1) and the refracted slit image (in Step 2) align cleanly with the telescope cross-wire.',
      commonMistakes:
        'Bumping the collimator draw-tube out of focus after optical alignment, blurring the slit image.',
      beforeStarting:
        'Verify the spectrometer collimator and telescope are pre-focused for parallel rays.',
    },
    {
      id: 'prism-table',
      partKey: 'prismTable',
      banglaName: 'Levelled Rotating Prism Table',
      englishName: 'Levelled Rotating Prism Table',
      whatItDoes:
        'Holds the triangular glass prism upright and rotates smoothly to vary the angle of incidence i while searching for the turning point of minimum deviation D_m.',
      howToUse:
        'Keep the prism table clamped firmly during Step 1 (measuring prism angle A by reflection), then rotate it slowly during Step 2 until the refracted slit image reverses direction.',
      commonMistakes:
        'Accidentally rotating the prism table between the left and right reflection readings in Step 1, which spoils the 2A = |T₂ − T₁| angle measurement.',
      beforeStarting:
        'Confirm the prism table is levelled horizontally with a spirit level.',
    },
    {
      id: 'prism-glass-prism',
      partKey: 'glassPrism',
      banglaName: 'Dense Flint Glass Triangular Prism',
      englishName: 'Dense Flint Glass Triangular Prism',
      whatItDoes:
        'Has two optically polished refracting faces meeting at an unknown refracting angle A and one frosted ground-glass base. It reflects parallel rays in Step 1 and refracts them by deviation δ in Step 2.',
      howToUse:
        'In Step 1, point the apex A directly toward the collimator so the beam splits equally across both polished faces. In Step 2, orient one polished face toward the collimator so light enters, refracts inside, and exits the opposite polished face.',
      commonMistakes:
        'Touching the polished optical faces with bare fingers (leaving smudges) or accidentally directing light through the frosted base.',
      beforeStarting:
        'Handle the prism strictly by its top and bottom triangular ends.',
    },
    {
      id: 'prism-telescope',
      partKey: 'telescope',
      banglaName: 'Rotating Astronomical Telescope with Cross-Wires',
      englishName: 'Rotating Astronomical Telescope with Cross-Wires',
      whatItDoes:
        'Tracks the reflected slit images from both prism faces (T₁ and T₂) in Step 1 and tracks the deviated slit image across incidence angles in Step 2.',
      howToUse:
        'Centre the sharp vertical slit image symmetrically on the vertical cross-wire before reading the circular scale at each position.',
      commonMistakes:
        'Stopping the telescope before the refracted image reaches its true turn-around point, overestimating D_m.',
      beforeStarting:
        'Record the straight-through direct-ray reading T₀ with the prism removed so deviation δ = |T − T₀| is referenced accurately.',
    },
    {
      id: 'prism-vernier',
      partKey: 'vernierScale',
      banglaName: 'Circular Main Scale & Vernier (Least Count 1′)',
      englishName: 'Circular Main Scale & Vernier (Least Count 1′)',
      whatItDoes:
        'Reads angular positions of the telescope in degrees and arcminutes so both prism angle A = |T₂ − T₁| / 2 and minimum deviation D_m are determined to high accuracy.',
      howToUse:
        'Read MSR + VSR × 1′ cleanly at every reflection and refraction setting, taking care across the 360° / 0° boundary if crossed.',
      commonMistakes:
        'Forgetting to divide |T₂ − T₁| by 2 when computing prism angle A, or confusing angle of incidence i with deviation δ.',
      beforeStarting:
        'Verify the vernier zero and 1′ least count before starting Step 1.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Keep the lamp OFF, level the prism table, and record direct reading T₀',
      instruction:
        'Ensure the monochromatic lamp is OFF while verifying the prism table is level and the telescope and collimator are focused for parallel rays. Switch the lamp ON with no prism on the table, align the telescope straight on the slit, and note the direct-ray angle T₀.',
      highlightPartKey: 'lightSource',
    },
    {
      stepNumber: 2,
      title: 'Step 1 (Prism Angle A): Point prism apex toward the collimator',
      instruction:
        'Place the flint glass prism at the centre of the table with its refracting apex A pointing straight at the collimator and its frosted base facing away, splitting the parallel beam evenly across both polished faces. Clamp the prism table fixed.',
      highlightPartKey: 'glassPrism',
    },
    {
      stepNumber: 3,
      title: 'Measure left and right reflected slit angles T₁ and T₂',
      instruction:
        'Rotate the telescope to the left to catch the slit image reflected from the left face and record vernier angle T₁. Then rotate the telescope to the right to catch the reflection from the right face and record T₂ without moving the prism.',
      highlightPartKey: 'telescope',
    },
    {
      stepNumber: 4,
      title: 'Calculate prism angle A = |T₂ − T₁| / 2',
      instruction:
        'Compute the angular separation 2A = |T₂ − T₁| between the two reflected beams and divide by 2 to obtain the measured prism angle A (near 60.0°).',
      highlightPartKey: 'vernierScale',
    },
    {
      stepNumber: 5,
      title: 'Step 2 (Minimum Deviation D_m): Turn one polished face toward the beam',
      instruction:
        'Unclamp the prism table and orient one polished refracting face toward the collimator so the parallel beam enters the prism, bends toward the base, and emerges from the second polished face.',
      highlightPartKey: 'prismTable',
    },
    {
      stepNumber: 6,
      title: 'Rotate the prism table to find the minimum deviation turning point',
      instruction:
        'Follow the refracted slit image with the telescope as you slowly rotate the prism table. Notice that deviation δ decreases to a lowest turning point (where the image pauses and reverses direction even though the prism keeps turning): that turning point is minimum deviation D_m.',
      highlightPartKey: 'prismTable',
    },
    {
      stepNumber: 7,
      title: 'Record deviation δ across at least three distinct incidence angles',
      instruction:
        'Take readings at three or more distinct angles of incidence i spanning below, near, and above the minimum deviation position so you can trace the symmetric U-shaped δ versus i curve and locate D_m accurately.',
      highlightPartKey: 'telescope',
    },
    {
      stepNumber: 8,
      title: 'Compute refractive index μ and switch the lamp OFF',
      instruction:
        'Plot deviation δ against incidence angle i, mark minimum deviation D_m, and calculate refractive index μ = sin((A + D_m) / 2) / sin(A / 2). Compare with the standard glass value and switch the lamp OFF.',
      highlightPartKey: 'lightSource',
    },
  ],
};

export default guide;
