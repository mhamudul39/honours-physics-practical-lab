import type { ExperimentLearningGuide } from '../guideShared';

const resolvingPowerGratingGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'rpg-lamp',
      partKey: 'sodiumLamp',
      banglaName: 'Sodium Vapour Lamp',
      englishName: 'Sodium Vapour Lamp',
      whatItDoes:
        'Emits intense yellow light consisting of a closely spaced pair of spectral lines (the sodium D doublet) used to test grating resolution.',
      howToUse:
        'Keep the lamp switched OFF while setting up the grating mechanically, then turn it ON and let the yellow emission stabilize before reading spectrometer angles.',
      commonMistakes:
        'Reading spectral angles before the lamp warms up or placing the lamp off the collimator axis.',
      beforeStarting:
        'Verify the lamp power starts OFF and the housing window faces the collimator slit directly.',
    },
    {
      id: 'rpg-collimator',
      partKey: 'collimator',
      banglaName: 'Collimator & Slit',
      englishName: 'Collimator & Narrow Slit',
      whatItDoes:
        'Collects light from the narrow entrance slit and delivers a parallel (collimated) beam normally onto the plane diffraction grating.',
      howToUse:
        'Narrow the slit jaws so spectral lines are crisp rather than broad bands, and focus the collimator tube so rays emerge strictly parallel.',
      commonMistakes:
        'Opening the collimator slit too wide, which broadens both doublet lines until they overlap even when the grating resolving power is sufficient.',
      beforeStarting:
        'Check that the slit edges are vertical, clean, and parallel to the grating rulings.',
    },
    {
      id: 'rpg-grating',
      partKey: 'diffractionGrating',
      banglaName: 'Plane Diffraction Grating & Aperture',
      englishName: 'Plane Diffraction Grating & Illuminated Slit W',
      whatItDoes:
        'Transparent glass plate ruled with N parallel lines per cm. The adjustable aperture width W selects N_total = N · W illuminated rulings that determine resolving power R = m · N_total.',
      howToUse:
        'Mount the grating normal to the collimated beam with its rulings strictly vertical, enter its ruling density N, and set the illuminated width W before recording orders.',
      commonMistakes:
        'Touching the delicate ruled surface, mounting the grating tilted from normal incidence, or changing N or W partway through a series of order readings.',
      beforeStarting:
        'Confirm the grating element rating N (lines/cm) and aperture width W (cm) are set and clamped securely.',
    },
    {
      id: 'rpg-table',
      partKey: 'spectrometerTable',
      banglaName: 'Spectrometer Circle & Vernier',
      englishName: 'Spectrometer Graduated Table & Vernier',
      whatItDoes:
        'Circular graduated scale on which the grating rests and the telescope rotates to measure diffraction angle θ from the central zero order.',
      howToUse:
        'Measure the angular position θ of each diffracted order relative to the undeviated direct beam (m = 0 at θ = 0°).',
      commonMistakes:
        'Confusing degrees and arcminutes on the vernier scale or forgetting to clamp the prism table after setting normal incidence.',
      beforeStarting:
        'Verify the central undeviated slit image aligns cleanly with θ = 0°.',
    },
    {
      id: 'rpg-telescope',
      partKey: 'telescope',
      banglaName: 'Spectrometer Telescope',
      englishName: 'Spectrometer Telescope & Eyepiece',
      whatItDoes:
        'Collects diffracted parallel rays at angle θ and focuses each order’s spectral lines onto a vertical cross-wire for precise angle measurement.',
      howToUse:
        'Swing the telescope smoothly from 0° outward to locate orders m = 1, 2, 3... and inspect the magnified eyepiece field to verify whether the yellow doublet is cleanly split.',
      commonMistakes:
        'Recording the same order twice or attempting to record an angle between spectral orders.',
      beforeStarting:
        'Focus the eyepiece on the cross-wire first to eliminate parallax.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect and Align the Spectrometer (Lamp OFF)',
      instruction:
        'Level the spectrometer base, focus the telescope for parallel rays, and check that the collimator, plane grating holder, and telescope lie on the same horizontal plane with the lamp switched OFF.',
      simulationNote:
        'Review the spectrometer layout above before turning the sodium lamp ON.',
      highlightPartKey: 'spectrometerTable',
    },
    {
      stepNumber: 2,
      title: 'Switch On the Sodium Vapour Lamp',
      instruction:
        'Switch on the sodium vapour lamp so a narrow vertical beam illuminates the collimator slit and falls normally on the plane diffraction grating.',
      simulationNote:
        'Click Lamp Power ON in the controls below to illuminate the collimator and grating.',
      highlightPartKey: 'sodiumLamp',
    },
    {
      stepNumber: 3,
      title: 'Enter Grating Ruling Density N and Set Illuminated Width W',
      instruction:
        'Note the grating’s ruling density N (lines per cm) and adjust the aperture width W (cm) across the grating face. Keep both N and W constant for your entire measurement series.',
      simulationNote:
        'Enter N (lines/cm) and set illuminated width W (cm) in the controls before recording readings.',
      highlightPartKey: 'diffractionGrating',
    },
    {
      stepNumber: 4,
      title: 'Locate the First-Order Diffraction Spectrum (m = 1)',
      instruction:
        'Rotate the spectrometer telescope away from the central undeviated image (θ = 0°) until the first-order yellow sodium spectrum enters the eyepiece cross-wire.',
      simulationNote:
        'Drag the telescope angle slider or use the order seek buttons to align the cross-wire on order m = 1.',
      highlightPartKey: 'telescope',
    },
    {
      stepNumber: 5,
      title: 'Inspect Resolution and Record Diffraction Angles',
      instruction:
        'Observe through the eyepiece whether the two yellow doublet lines (D₂ and D₁) are cleanly resolved or merged into a single band, and record their diffraction angles θ_D2 and θ_D1.',
      simulationNote:
        'Check the live Telescope Eyepiece Intensity view and click Record Order Reading.',
      highlightPartKey: 'telescope',
    },
    {
      stepNumber: 6,
      title: 'Repeat Across Higher Observable Orders (m = 2, 3, ...)',
      instruction:
        'Swing the telescope outward to higher diffraction orders (m = 2, 3, ...) and record at least 3 distinct orders without changing N or W.',
      simulationNote:
        'Record at least 3 distinct orders; duplicate orders are refused automatically.',
      highlightPartKey: 'spectrometerTable',
    },
    {
      stepNumber: 7,
      title: 'Plot sin θ vs Order m and Extract Both Slopes',
      instruction:
        'Compute sin θ for both lines in each order and plot sin θ against m. Determine the slope λ / (a + b) of each straight line to find wavelengths λ_D2, λ_D1, and doublet separation Δλ.',
      simulationNote:
        'Inspect the live sin θ vs order m graph below to verify linearity and slopes.',
      highlightPartKey: 'diffractionGrating',
    },
    {
      stepNumber: 8,
      title: 'Evaluate Resolving Power R and Rayleigh Criterion',
      instruction:
        'Calculate N_total = N · W, resolving power R = m · N_total, and minimum resolvable separation Δλ_min = λ / R in nanometers. Confirm whether Δλ_min ≤ Δλ so the sodium doublet is resolved.',
      simulationNote:
        'Review the unlocked Calculation and Result sections once 3+ distinct orders are recorded.',
      highlightPartKey: 'collimator',
    },
  ],
};

export default resolvingPowerGratingGuide;
