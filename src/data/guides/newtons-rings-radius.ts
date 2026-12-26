import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'nrr-sodium-lamp',
      partKey: 'sodiumLamp',
      banglaName: 'Monochromatic Sodium Vapor Lamp (λ = 589 nm)',
      englishName: 'Monochromatic Sodium Vapor Lamp (λ = 589 nm)',
      whatItDoes:
        'Supplies nearly monochromatic yellow light (λ = 589 nm) needed to produce many sharp, high-contrast concentric interference rings.',
      howToUse:
        'Switch the lamp ON after positioning the glass plates and allow it to warm up to a steady golden-yellow glow before taking microscope readings.',
      commonMistakes:
        'Attempting to measure high-order rings with white light, where overlapping colors wash out ring boundaries beyond the first few orders.',
      beforeStarting:
        'Keep the lamp switched OFF while cleaning and resting the plano-convex lens on the flat glass plate.',
    },
    {
      id: 'nrr-condensing-lens',
      partKey: 'condensingLens',
      banglaName: 'Condensing Convex Lens',
      englishName: 'Condensing Convex Lens',
      whatItDoes:
        'Collects diverging light from the sodium lamp and forms a broad horizontal parallel beam directed onto the 45° glass plate.',
      howToUse:
        'Position the sodium lamp near the principal focus of the condensing lens so the field of view under the microscope is evenly bright.',
      commonMistakes:
        'Leaving the condensing lens off-axis so one side of the Newton’s ring pattern is dim and hard to align.',
      beforeStarting:
        'Check that the lens is clean and aligned at the same height as the sodium lamp aperture.',
    },
    {
      id: 'nrr-glass-plate-45',
      partKey: 'glassPlate45',
      banglaName: '45° Inclined Beam-Splitter Glass Plate',
      englishName: '45° Inclined Beam-Splitter Glass Plate',
      whatItDoes:
        'Reflects the horizontal parallel sodium beam vertically downward at normal incidence onto the air film and transmits the reflected interference rays upward into the microscope.',
      howToUse:
        'Adjust the inclination of the glass plate to 45° until bright yellow light fills the travelling microscope field uniformly.',
      commonMistakes:
        'Tilting the plate significantly away from 45°, which produces oblique incidence and dims the reflected rings.',
      beforeStarting:
        'Wipe dust off both faces of the inclined glass plate gently with soft lens paper.',
    },
    {
      id: 'nrr-lens-plate',
      partKey: 'lensPlateAssembly',
      banglaName: 'Plano-Convex Lens on Optically Flat Glass Plate',
      englishName: 'Plano-Convex Lens on Optically Flat Glass Plate',
      whatItDoes:
        'Traps a circularly symmetric wedge-shaped thin air film of thickness t = r² / (2R) whose reflected rays interfere to form Newton’s rings.',
      howToUse:
        'Place the curved surface of the plano-convex lens gently downward at the center of the optically flat glass plate.',
      commonMistakes:
        'Leaving dust specks between the lens and flat plate, which tilts the air film and shifts the central contact spot.',
      beforeStarting:
        'Clean both the curved lens face and flat glass plate carefully without scratching the optical polish.',
    },
    {
      id: 'nrr-microscope',
      partKey: 'travellingMicroscope',
      banglaName: 'Travelling Microscope with Horizontal Vernier (LC = 0.001 cm)',
      englishName: 'Travelling Microscope with Horizontal Vernier (LC = 0.001 cm)',
      whatItDoes:
        'Magnifies the concentric interference rings and measures left and right tangent positions x_L and x_R across each dark ring to 0.001 cm precision.',
      howToUse:
        'Focus on the rings without parallax, align the horizontal cross-wire through the central dark spot, and translate the horizontal screw in one direction while reading x_L and x_R.',
      commonMistakes:
        'Reversing the micrometer screw between tangents (introducing backlash error) or measuring an off-center chord instead of a true diameter.',
      beforeStarting:
        'Verify the main-scale units (cm) and vernier least count (0.001 cm) before starting measurements.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Clean and assemble the lens on the optically flat glass plate',
      instruction:
        'With the sodium lamp OFF, wipe both the plano-convex lens and optically flat glass plate gently with lens paper and rest the curved lens face downward on the flat plate.',
      highlightPartKey: 'lensPlateAssembly',
    },
    {
      stepNumber: 2,
      title: 'Switch ON the monochromatic sodium vapor lamp',
      instruction:
        'Power ON the sodium lamp (λ = 589 nm) and wait until its emission reaches a steady, uniform golden-yellow glow.',
      highlightPartKey: 'sodiumLamp',
    },
    {
      stepNumber: 3,
      title: 'Collimate the light with the condensing lens',
      instruction:
        'Align the condensing convex lens in front of the lamp so a broad horizontal parallel yellow beam strikes the inclined beam-splitter plate.',
      highlightPartKey: 'condensingLens',
    },
    {
      stepNumber: 4,
      title: 'Set the 45° glass plate for normal incidence',
      instruction:
        'Adjust the inclined glass plate to 45° so the parallel beam reflects vertically downward onto the air film and illuminates the microscope field brightly.',
      highlightPartKey: 'glassPlate45',
    },
    {
      stepNumber: 5,
      title: 'Focus the travelling microscope sharply on the rings',
      instruction:
        'Rack the travelling microscope vertically until the central dark spot and surrounding concentric dark and bright rings appear sharp with zero parallax against the cross-wire.',
      highlightPartKey: 'travellingMicroscope',
    },
    {
      stepNumber: 6,
      title: 'Center the horizontal cross-wire along a true diameter',
      instruction:
        'Adjust the transverse stage screw so the horizontal cross-wire passes straight through the center of the central dark spot.',
      highlightPartKey: 'travellingMicroscope',
    },
    {
      stepNumber: 7,
      title: 'Measure left (x_L) and right (x_R) tangents of a dark ring',
      instruction:
        'Align the vertical cross-wire tangent to the left side of a chosen dark ring n to record x_L, then translate steadily in one direction to the right tangent x_R of the same ring.',
      highlightPartKey: 'travellingMicroscope',
    },
    {
      stepNumber: 8,
      title: 'Repeat across at least three distinct dark ring orders',
      instruction:
        'Collect paired left and right tangent readings for at least three distinct dark ring orders (such as n = 2, 6, 10, and 12) and calculate D_n = |x_R − x_L| and D_n².',
      highlightPartKey: 'lensPlateAssembly',
    },
    {
      stepNumber: 9,
      title: 'Plot D_n² vs n, compute radius of curvature R, and switch lamp OFF',
      instruction:
        'Plot squared diameter D_n² (cm²) against ring order n, determine the linear slope m = 4λR, calculate R = m / (4λ) in cm using λ = 589 nm, and switch the lamp OFF.',
      highlightPartKey: 'sodiumLamp',
    },
  ],
};

export default guide;
