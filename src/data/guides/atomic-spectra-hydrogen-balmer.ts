import type { ExperimentLearningGuide } from '../guideShared';

const hydrogenBalmerGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'hb-tube',
      partKey: 'tube',
      banglaName: 'Hydrogen Gas Discharge Tube',
      englishName: 'Hydrogen Gas Discharge Tube',
      whatItDoes:
        'Excites low-pressure atomic hydrogen with high voltage so electrons transition from n = 3, 4, 5, 6 down to n = 2, emitting the visible Balmer lines.',
      howToUse:
        'Position the glowing narrow capillary strictly in front of the collimator slit and switch Power OFF between measurement sessions.',
      commonMistakes:
        'Leaving the high-voltage discharge tube running continuously when not taking readings, overheating the capillary.',
      beforeStarting:
        'Verify the discharge power supply is OFF while leveling the spectrometer and mounting the diffraction grating.',
    },
    {
      id: 'hb-grating',
      partKey: 'grating',
      banglaName: 'Collimator & Plane Diffraction Grating (d = 1/N)',
      englishName: 'Collimator & Plane Diffraction Grating (d = 1/N)',
      whatItDoes:
        'Collimates light into parallel rays and disperses each wavelength λ to discrete diffraction angles obeying d sin(θ) = m λ.',
      howToUse:
        'Clamp the grating (600 lines/mm or 300 lines/mm) strictly perpendicular to the collimator beam and note its spacing d = 1/N.',
      commonMistakes:
        'Touching the delicate ruled grating surface or mounting the grating tilted away from normal incidence.',
      beforeStarting:
        'Record the ruling constant N (lines/mm) and calculate exact slit spacing d = 1/N in nanometers.',
    },
    {
      id: 'hb-telescope',
      partKey: 'telescope',
      banglaName: 'Rotating Telescope & Circular Vernier Scale',
      englishName: 'Rotating Telescope & Circular Vernier Scale',
      whatItDoes:
        'Sweeps around the diffraction grating from 0° to 65° to measure each spectral line’s diffraction angle θ to 0.01°.',
      howToUse:
        'Swing the telescope smoothly until a glowing colored line enters view, then use the fine tangent screw to align it accurately.',
      commonMistakes:
        'Confusing first-order (m = 1) and second-order (m = 2) angles or reading the vernier scale with parallax.',
      beforeStarting:
        'Focus the telescope for parallel light and verify the central 0° direct-beam reference.',
    },
    {
      id: 'hb-eyepiece',
      partKey: 'eyepiece',
      banglaName: 'Spectrometer Eyepiece Crosswire View',
      englishName: 'Spectrometer Eyepiece Crosswire View',
      whatItDoes:
        'Magnifies the narrow glowing Balmer lines (Red H-α, Cyan H-β, Blue-Violet H-γ, Violet H-δ) against a sharp vertical reference crosswire.',
      howToUse:
        'Center each glowing emission line directly onto the vertical crosswire (within ±0.15°) before recording angle θ.',
      commonMistakes:
        'Recording a reading while the spectral line is still off-center in the eyepiece field of view.',
      beforeStarting:
        'Adjust the eyepiece focus until the vertical crosswire appears razor-sharp.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Mount grating normal to collimator with H₂ Tube OFF',
      instruction:
        'Level the spectrometer, narrow the collimator slit, and mount the plane transmission grating (600 or 300 lines/mm) perpendicular to the collimator axis.',
      highlightPartKey: 'grating',
    },
    {
      stepNumber: 2,
      title: 'Switch ON Hydrogen Discharge Tube & select order m',
      instruction:
        'Switch ON the hydrogen discharge power supply, verify the pinkish-red plasma glow, and choose diffraction order m = 1 (or m = 2).',
      simulationNote: 'Select grating ruling and order m, then switch H₂ Discharge Power ON below.',
      highlightPartKey: 'tube',
    },
    {
      stepNumber: 3,
      title: 'Sweep telescope to locate Balmer spectral lines',
      instruction:
        'Rotate the spectrometer telescope away from 0° to observe H-δ (violet), H-γ (blue-violet), H-β (cyan), and H-α (red) in order of increasing diffraction angle θ.',
      simulationNote: 'Sweep angle θ using the slider or Sweep Next Spectral Line button.',
      highlightPartKey: 'telescope',
    },
    {
      stepNumber: 4,
      title: 'Center each line on the crosswire and record θ',
      instruction:
        'Use fine vernier adjustments to place the vertical crosswire dead-center on at least three Balmer lines (H-α, H-β, H-γ, and optionally H-δ) and record each angle θ.',
      simulationNote: 'Use Fine Center or ±0.05° steps until the line locks on the crosswire, then click Record.',
      highlightPartKey: 'eyepiece',
    },
    {
      stepNumber: 5,
      title: 'Compute λ, plot 1/λ vs (1/4 − 1/n²), and find R_H',
      instruction:
        'Calculate λ = d sin(θ)/m and wavenumber 1/λ for every line, determine the Rydberg constant R_H from the linear slope against (1/4 − 1/n²), and switch the H₂ tube OFF.',
      highlightPartKey: 'grating',
    },
  ],
};

export default hydrogenBalmerGuide;
