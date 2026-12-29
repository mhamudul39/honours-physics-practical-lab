import type { ExperimentLearningGuide } from '../guideShared';

const laserGratingGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'lg-laser',
      partKey: 'laser',
      banglaName: 'Monochromatic Laboratory Laser Source',
      englishName: 'Monochromatic Laboratory Laser Source',
      whatItDoes:
        'Emits a narrow, coherent, monochromatic beam along the optical bench axis toward the diffraction grating.',
      howToUse:
        'Mount horizontally at the same height as the grating center and keep the power switch OFF until optical alignment is verified.',
      commonMistakes:
        'Leaving the laser beam aimed toward eye level or bumping the laser mount mid-experiment so the zero-order spot shifts.',
      beforeStarting:
        'Confirm the laser power switch is OFF and ensure the optical path is clear of reflective objects.',
    },
    {
      id: 'lg-grating',
      partKey: 'grating',
      banglaName: 'Plane Transmission Diffraction Grating',
      englishName: 'Plane Transmission Diffraction Grating',
      whatItDoes:
        'Contains N closely spaced parallel slits per millimeter (spacing d = 1/N) that split the incident laser beam into constructive interference orders m = 0, ±1, ±2, ...',
      howToUse:
        'Clamp the grating vertically in its mount strictly perpendicular to the incident laser beam and record its ruling N (lines/mm).',
      commonMistakes:
        'Tilting the grating slightly (causing asymmetric +m and −m spot distances) or touching the delicate ruled grating surface with fingers.',
      beforeStarting:
        'Verify the lines/mm value printed on the grating frame and check that its back-reflection returns straight onto the laser aperture.',
    },
    {
      id: 'lg-screen',
      partKey: 'screen',
      banglaName: 'Graduated Observation Screen & Optical Bench',
      englishName: 'Graduated Observation Screen & Optical Bench',
      whatItDoes:
        'Intercepts the diffracted beams at a measured perpendicular distance L so lateral spot distances y_m from the central spot (m = 0) can be read accurately.',
      howToUse:
        'Set the screen perpendicular to the optical rail at a known distance L (e.g., 100 cm) and read the millimeter scale at the center of each bright diffraction spot.',
      commonMistakes:
        'Measuring L to the front edge of the stand instead of the grating plane, or applying small-angle approximation sin θ ≈ y/L at large angles.',
      beforeStarting:
        'Align the zero mark (y = 0 cm) of the screen ruler directly on the central bright spot (m = 0).',
    },
    {
      id: 'lg-cursor',
      partKey: 'cursor',
      banglaName: 'Screen Measuring Cursor & Angle Readout',
      englishName: 'Screen Measuring Cursor & Angle Readout',
      whatItDoes:
        'Pinpoints the lateral center y of each bright diffraction maximum to calculate tan(θ) = y/L, angle θ, and exact sin(θ).',
      howToUse:
        'Slide the cursor cleanly onto the brightest core of each successive order (m = 1, 2, 3...) and log each distinct order in the observation table.',
      commonMistakes:
        'Miscounting the diffraction order m or recording the same order twice instead of measuring at least three distinct orders.',
      beforeStarting:
        'Verify the central m = 0 reference spot sits cleanly at y = 0.00 cm before measuring m = 1, 2, 3...',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Align Laser, Grating, and Screen',
      instruction:
        'Mount the laser source, plane transmission diffraction grating, and graduated screen collinearly on the optical bench with the laser power OFF. Verify the grating ruling N (lines/mm) and measure the perpendicular grating-to-screen distance L (cm).',
      simulationNote:
        'Select a laser source, enter or choose the grating lines/mm (default 300 lines/mm), and set screen distance L (default 100 cm).',
      highlightPartKey: 'grating',
    },
    {
      stepNumber: 2,
      title: 'Energize the Laser & Verify Zero Order',
      instruction:
        'Switch ON the laser power supply and verify that the central zero-order maximum (m = 0) strikes the screen center cleanly with symmetric higher-order bright spots flanking it.',
      simulationNote:
        'Switch Laser Power ON to project the diffraction pattern onto the observation screen.',
      highlightPartKey: 'laser',
    },
    {
      stepNumber: 3,
      title: 'Measure First-Order Spot Position (m = 1)',
      instruction:
        'Align the screen scale cursor onto the center of the first-order bright spot (m = 1). Record its lateral distance y₁ from the central spot, and compute tan(θ₁) = y₁/L, θ₁ = arctan(y₁/L), and sin(θ₁).',
      simulationNote:
        'Move the screen cursor onto the m = 1 bright spot (or use Next Bright Spot) and click Record Reading.',
      highlightPartKey: 'cursor',
    },
    {
      stepNumber: 4,
      title: 'Measure Higher Diffraction Orders (m = 2, 3, ...)',
      instruction:
        'Repeat the lateral distance measurement y_m for successive distinct orders m = 2, 3, and higher visible maxima while keeping grating N and screen distance L unchanged.',
      simulationNote:
        'Advance the cursor to m = 2, m = 3 (and m = 4 if visible) and record each distinct order.',
      highlightPartKey: 'screen',
    },
    {
      stepNumber: 5,
      title: 'Plot sin(θ) vs m and Determine Wavelength λ',
      instruction:
        'Plot sin(θ) on the vertical axis against diffraction order m on the horizontal axis. Find the straight-line slope S = λ/d, multiply by d = 1/N to obtain λ in nanometers, and compare with the known laser colour.',
      simulationNote:
        'Inspect the live sin(θ) vs m graph, step-by-step calculation, and percentage error in the Result section.',
      highlightPartKey: 'screen',
    },
  ],
};

export default laserGratingGuide;
