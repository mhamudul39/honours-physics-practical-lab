import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'st-capillary-tube',
      partKey: 'capillaryTube',
      banglaName: 'Glass Capillary Tube (r)',
      englishName: 'Glass Capillary Tube (r)',
      whatItDoes:
        'Fine, uniform-bore glass tube (inner radius 0.20–0.65 mm) in which adhesive forces draw pure water upward to equilibrium height h.',
      howToUse:
        'Clamp the tube strictly vertically so its open bottom dips cleanly below the water surface without touching the beaker floor.',
      commonMistakes:
        'Using a greasy or dirty bore, which raises the contact angle θ above 0° and lowers the capillary rise height.',
      beforeStarting:
        'Rinse the inner bore with clean distilled water and check that no air bubbles are trapped inside.',
    },
    {
      id: 'st-beaker-water',
      partKey: 'beakerWater',
      banglaName: 'Beaker with Pure Water',
      englishName: 'Beaker with Pure Water',
      whatItDoes:
        'Holds clean distilled water at a known temperature so the capillary tube can draw liquid from a wide, flat free surface.',
      howToUse:
        'Fill the beaker nearly to the brim on a sturdy stand so the water surface is clearly visible to the travelling microscope.',
      commonMistakes:
        'Using tap water with soap, dust, or dissolved impurities that lower surface tension.',
      beforeStarting:
        'Wash the beaker well and fill it with clean distilled water at a steady room temperature.',
    },
    {
      id: 'st-pointer-pin',
      partKey: 'pointerPin',
      banglaName: 'Bent Pointer Needle (R₀)',
      englishName: 'Bent Pointer Needle (R₀)',
      whatItDoes:
        'Sharp bent brass pin attached beside the capillary tube whose tip marks the exact free water surface level for reference reading R₀.',
      howToUse:
        'Adjust the stand height until the pointed tip just kisses its own reflection on the water surface without plunging under.',
      commonMistakes:
        'Dipping the pointer tip deep below the surface or shifting the pointer before recording R₀.',
      beforeStarting:
        'Ensure the pointer tip is clean, straight, and positioned cleanly beside the capillary tube.',
    },
    {
      id: 'st-microscope',
      partKey: 'travellingMicroscope',
      banglaName: 'Travelling Microscope',
      englishName: 'Travelling Microscope',
      whatItDoes:
        'Precision optical microscope mounted on a vertical vernier scale (least count 0.001 cm = 0.01 mm) that measures meniscus reading R₁ and pointer reading R₀.',
      howToUse:
        'Bring the horizontal cross-wire tangent to the lowest point of the concave meniscus to read R₁, then focus on the pointer tip to read R₀.',
      commonMistakes:
        'Focusing on the upper rim of the meniscus instead of its lowest curved vertex, or introducing screw backlash.',
      beforeStarting:
        'Level the microscope base, check the vernier least count (0.01 mm), and focus the eyepiece cross-wires sharply.',
    },
    {
      id: 'st-clamp-stand',
      partKey: 'clampStand',
      banglaName: 'Vertical Clamp Stand',
      englishName: 'Vertical Clamp Stand',
      whatItDoes:
        'Holds both the capillary tube and bent pointer needle rigidly vertical above the water beaker with zero wobble.',
      howToUse:
        'Tighten the rubber-lined jaw gently around the glass tube so it hangs plumb without cracking the glass.',
      commonMistakes:
        'Clamping the tube at a slant or letting the clamp slip while swapping tubes.',
      beforeStarting:
        'Verify the stand sits firmly on a vibration-free table and the clamp screws move smoothly.',
    },
    {
      id: 'st-thermometer',
      partKey: 'thermometer',
      banglaName: 'Thermometer (Temp °C)',
      englishName: 'Thermometer (Temp °C)',
      whatItDoes:
        'Measures the water temperature in °C because both water surface tension T and density ρ change noticeably with temperature.',
      howToUse:
        'Dip the bulb gently into the beaker water for half a minute and read the mercury column at eye level before taking readings.',
      commonMistakes:
        'Ignoring room temperature changes or mixing readings taken at different water temperatures in the same graph.',
      beforeStarting:
        'Check the thermometer scale (0°C–50°C) and keep water temperature constant throughout one set of observations.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Clean the glass capillary tubes and beaker',
      instruction:
        'Wash the glass capillary tubes and beaker with dilute soap solution and rinse thoroughly with distilled water so no grease remains inside the bore.',
      highlightPartKey: 'capillaryTube',
    },
    {
      stepNumber: 2,
      title: 'Fill the beaker and record water temperature',
      instruction:
        'Pour clean distilled water into the beaker, place it on the bench stand, and measure the water temperature with a thermometer to note density ρ.',
      simulationNote: 'Set the water temperature below before beginning your run.',
      highlightPartKey: 'thermometer',
    },
    {
      stepNumber: 3,
      title: 'Clamp the capillary tube vertically in water',
      instruction:
        'Fix the first capillary tube of known inner radius r strictly vertically in the clamp stand so its lower end dips cleanly below the water surface without touching the bottom.',
      simulationNote: 'Select a capillary tube radius r below to mount it vertically.',
      highlightPartKey: 'clampStand',
    },
    {
      stepNumber: 4,
      title: 'Adjust the bent pointer needle to the water surface',
      instruction:
        'Move the bent brass pointer needle beside the tube until its sharp tip just touches its own reflection on the free water surface in the beaker.',
      highlightPartKey: 'pointerPin',
    },
    {
      stepNumber: 5,
      title: 'Focus the travelling microscope on the concave meniscus (R₁)',
      instruction:
        'Level the travelling microscope, focus horizontally onto the water column inside the tube, and align the horizontal cross-wire tangent to the lowest point of the concave meniscus. Record vertical scale reading R₁.',
      simulationNote: 'Adjust the microscope vertical height to focus the cross-wire on the meniscus vertex.',
      highlightPartKey: 'travellingMicroscope',
    },
    {
      stepNumber: 6,
      title: 'Record the pointer tip reading (R₀) and find height h',
      instruction:
        'Lower the beaker carefully without shifting the pointer, focus the microscope on the pointer tip to note reading R₀, and subtract to obtain capillary rise h = R₁ − R₀.',
      simulationNote: 'Record the observation in the data table once the cross-wire is aligned.',
      highlightPartKey: 'pointerPin',
    },
    {
      stepNumber: 7,
      title: 'Repeat with at least three different tube radii',
      instruction:
        'Keeping the water temperature unchanged, replace the capillary tube with other bores of different known radii r (for example 0.20, 0.30, 0.45, and 0.60 mm) and measure h for each tube.',
      simulationNote: 'Take at least 3 readings using different tube radii at the same temperature.',
      highlightPartKey: 'capillaryTube',
    },
    {
      stepNumber: 8,
      title: 'Plot h versus 1/r and determine the graph slope',
      instruction:
        'Compute reciprocal radius 1/r (mm⁻¹) for each row, plot h (cm) on the vertical axis against 1/r on the horizontal axis, and measure the slope m = dh / d(1/r) of the best-fit straight line.',
      simulationNote: 'Inspect your auto-scaled h vs 1/r graph and best-fit slope below.',
      highlightPartKey: 'beakerWater',
    },
    {
      stepNumber: 9,
      title: 'Calculate surface tension T and percentage error',
      instruction:
        'Convert slope m to SI units (m²) and compute T = (m · ρ · g) / (2 · cos θ) with cos θ ≈ 1. Compare your measured T with the standard value of water at that temperature (≈ 0.0728 N/m at 20°C).',
      simulationNote: 'Review the Calculation, Result, and Precautions sections below.',
      highlightPartKey: 'travellingMicroscope',
    },
  ],
};

export default guide;
