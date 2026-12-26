import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'nrw-sodium-lamp',
      partKey: 'sodiumLamp',
      banglaName: 'Monochromatic Sodium Vapor Lamp',
      englishName: 'Monochromatic Sodium Vapor Lamp',
      whatItDoes:
        'Provides the monochromatic yellow light whose unknown wavelength λ is determined from the concentric Newton’s ring diameters.',
      howToUse:
        'Switch the lamp ON after aligning the plates and let it warm up to steady golden-yellow illumination before taking vernier readings.',
      commonMistakes:
        'Taking readings before the lamp stabilizes or using unfiltered white light where high-order rings wash out.',
      beforeStarting:
        'Keep the lamp switched OFF while setting up the lens-plate assembly and checking the known lens radius R.',
    },
    {
      id: 'nrw-condensing-lens',
      partKey: 'condensingLens',
      banglaName: 'Condensing Convex Lens',
      englishName: 'Condensing Convex Lens',
      whatItDoes:
        'Turns diverging rays from the sodium lamp into a uniform horizontal parallel beam directed onto the 45° glass plate.',
      howToUse:
        'Place the sodium lamp near the focal plane of the condensing lens so the microscope field is evenly illuminated.',
      commonMistakes:
        'Misaligning the condensing lens off-axis so one side of the rings is dim.',
      beforeStarting:
        'Confirm the condensing lens is clean and aligned horizontally with the lamp window.',
    },
    {
      id: 'nrw-glass-plate-45',
      partKey: 'glassPlate45',
      banglaName: '45° Inclined Beam-Splitter Glass Plate',
      englishName: '45° Inclined Beam-Splitter Glass Plate',
      whatItDoes:
        'Reflects the horizontal beam vertically downward onto the air film at normal incidence and transmits interfering reflected rays into the microscope.',
      howToUse:
        'Tilt the glass plate to 45° until bright yellow light fills the microscope eyepiece uniformly.',
      commonMistakes:
        'Leaving the glass plate tilted away from 45°, causing oblique illumination and dim fringes.',
      beforeStarting:
        'Wipe dust gently from both faces of the inclined glass plate.',
    },
    {
      id: 'nrw-lens-plate',
      partKey: 'lensPlateAssembly',
      banglaName: 'Plano-Convex Lens (Known R) on Flat Glass Plate',
      englishName: 'Plano-Convex Lens (Known R) on Flat Glass Plate',
      whatItDoes:
        'Forms a circular thin air wedge of known spherical radius of curvature R (in cm) so measured ring diameters determine the light wavelength λ.',
      howToUse:
        'Verify the calibrated radius of curvature R of the plano-convex lens, then rest its curved surface gently on the center of the flat glass plate.',
      commonMistakes:
        'Entering an inaccurate lens radius R or trapping dust between the lens and flat plate.',
      beforeStarting:
        'Record the known lens radius R (cm) from its calibration label and clean both glass surfaces carefully.',
    },
    {
      id: 'nrw-microscope',
      partKey: 'travellingMicroscope',
      banglaName: 'Travelling Microscope with Horizontal Vernier (LC = 0.001 cm)',
      englishName: 'Travelling Microscope with Horizontal Vernier (LC = 0.001 cm)',
      whatItDoes:
        'Measures the horizontal left and right tangent readings x_L and x_R of each dark ring to 0.001 cm precision.',
      howToUse:
        'Focus on the central dark spot and rings without parallax, then traverse smoothly in one direction to record x_L and x_R.',
      commonMistakes:
        'Reversing screw direction between tangents (backlash error) or measuring an off-center chord instead of a full diameter.',
      beforeStarting:
        'Check the vernier least count (0.001 cm) and ensure the horizontal carriage slides smoothly.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Record the known radius of curvature R of the plano-convex lens',
      instruction:
        'Note the accurately known radius of curvature R (in cm) of the plano-convex lens (previously measured with a spherometer) before assembling the plates.',
      highlightPartKey: 'lensPlateAssembly',
    },
    {
      stepNumber: 2,
      title: 'Clean and rest the plano-convex lens on the flat glass plate',
      instruction:
        'With the sodium lamp OFF, wipe both glass surfaces gently with lens tissue and rest the curved lens surface at the center of the flat plate.',
      highlightPartKey: 'lensPlateAssembly',
    },
    {
      stepNumber: 3,
      title: 'Switch ON the monochromatic sodium vapor lamp',
      instruction:
        'Turn ON the sodium lamp and allow it to warm up until steady golden-yellow light illuminates the condensing lens.',
      highlightPartKey: 'sodiumLamp',
    },
    {
      stepNumber: 4,
      title: 'Align the condensing lens and 45° glass plate',
      instruction:
        'Adjust the condensing lens and the 45° inclined glass plate so parallel rays fall normally downward onto the air film between the lens and flat plate.',
      highlightPartKey: 'glassPlate45',
    },
    {
      stepNumber: 5,
      title: 'Focus the travelling microscope without parallax',
      instruction:
        'Rack the microscope tube vertically until the central dark spot and surrounding concentric rings appear sharp with zero parallax relative to the cross-wire.',
      highlightPartKey: 'travellingMicroscope',
    },
    {
      stepNumber: 6,
      title: 'Align the horizontal cross-wire through the ring center',
      instruction:
        'Position the microscope stage so the horizontal cross-wire bisects the central dark spot symmetrically along a true diameter.',
      highlightPartKey: 'travellingMicroscope',
    },
    {
      stepNumber: 7,
      title: 'Measure left (x_L) and right (x_R) tangents of dark rings',
      instruction:
        'Set the vertical cross-wire tangent to the left side of dark ring n to record x_L, then translate steadily in one direction to read the right tangent x_R.',
      highlightPartKey: 'travellingMicroscope',
    },
    {
      stepNumber: 8,
      title: 'Collect diameters across at least three distinct dark ring orders',
      instruction:
        'Repeat left and right tangent measurements across at least three well-spaced dark ring orders (such as n = 2, 6, 10, and 12) and calculate D_n = |x_R − x_L| and D_n².',
      highlightPartKey: 'condensingLens',
    },
    {
      stepNumber: 9,
      title: 'Plot D_n² vs n, calculate wavelength λ, and switch lamp OFF',
      instruction:
        'Plot D_n² (cm²) against n, find the linear slope (4λR), compute λ using both (D_{n+p}² − D_n²)/(4pR) and Slope/(4R) in nm, and switch the lamp OFF.',
      highlightPartKey: 'sodiumLamp',
    },
  ],
};

export default guide;
