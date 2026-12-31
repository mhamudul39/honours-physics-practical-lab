import type { ExperimentLearningGuide } from '../guideShared';

const strainWilliamsonHallGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'xray-tube',
      partKey: 'xrayTube',
      banglaName: 'Cu Kα X-Ray Source',
      englishName: 'Sealed Cu Kα X-Ray Tube (λ = 0.15406 nm)',
      whatItDoes:
        'Generates monochromatic Cu Kα X-rays (λ = 0.15406 nm) through a Ni β-filter and divergence slits to illuminate the nanopowder sample.',
      howToUse:
        'Verify the radiation enclosure doors are latched, then energize the X-ray tube (typical 40 kV, 30 mA) and wait for beam current stabilization before scanning.',
      commonMistakes:
        'Forgetting to switch OFF the tube after measurements or using the wrong X-ray wavelength in Kλ / D.',
      beforeStarting:
        'Confirm the X-ray tube starts powered OFF and radiation safety interlocks are engaged.',
    },
    {
      id: 'sample-stage',
      partKey: 'sampleStage',
      banglaName: 'Goniometer Sample Holder',
      englishName: 'θ–2θ Powder Sample Stage & LaB₆ Standard',
      whatItDoes:
        'Holds either the annealed crystalline reference standard (for instrumental broadening βinst) or the flat-packed nanopowder specimen (ZnO or TiO₂) at the exact goniometer axis.',
      howToUse:
        'First scan the LaB₆ reference standard to log βinst = 0.10°. Then pack the nanopowder smoothly flush with the holder face and mount it centered on the goniometer.',
      commonMistakes:
        'Skipping the instrumental standard scan or packing the powder unevenly above/below the sample plane.',
      beforeStarting:
        'Inspect the sample surface to confirm it is flat and dust-free.',
    },
    {
      id: 'goniometer-detector',
      partKey: 'detector',
      banglaName: '2θ Goniometer & X-Ray Detector',
      englishName: '2θ Scanning Arm & Solid-State X-Ray Detector',
      whatItDoes:
        'Rotates synchronously at 2θ as the sample tilts by θ, recording diffracted intensity (counts/s) and measuring each peak position 2θ and full width at half maximum (FWHM βobs).',
      howToUse:
        'Scan slowly across each diffraction peak from low 2θ to high 2θ so both peak centers and half-maximum widths are resolved clearly.',
      commonMistakes:
        'Recording only 2 or 3 closely clustered low-angle peaks, leaving too narrow a 4 sin θ lever arm to separate strain from size.',
      beforeStarting:
        'Keep divergence and receiving slit widths identical between the standard scan and the nanopowder scan.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Check X-Ray Safety & Power ON the Cu Kα Diffractometer',
      instruction:
        'Confirm the X-ray generator starts powered OFF, verify the interlocked lead-glass enclosure is closed, and switch ON the Cu Kα source (λ = 0.15406 nm).',
      simulationNote:
        'Click the X-Ray Tube Power switch to energize the Cu Kα source.',
      highlightPartKey: 'xrayTube',
    },
    {
      stepNumber: 2,
      title: 'Calibrate Instrumental Broadening with the Standard Sample',
      instruction:
        'Mount the well-annealed crystalline reference standard (LaB₆) to measure the diffractometer instrumental broadening βinst = 0.10°. Subtracting βinst from every observed peak width isolates true sample broadening.',
      simulationNote:
        'Click "Calibrate Standard (βinst = 0.10°)" before recording nanopowder peaks.',
      highlightPartKey: 'sampleStage',
    },
    {
      stepNumber: 3,
      title: 'Mount Nanopowder & Record at Least 5 Peaks Across a Wide 2θ Range',
      instruction:
        'Replace the standard with the ZnO or TiO₂ nanopowder sample. Scan 2θ across low- and high-angle reflections and record at least 5 distinct peaks (spanning at least 18° in 2θ), noting 2θ, observed FWHM βobs, and corrected FWHM β = βobs − βinst.',
      simulationNote:
        'Use the 2θ scan slider or peak quick-tune buttons to lock onto at least 5 peaks spanning low and high angles, then record each peak.',
      highlightPartKey: 'detector',
    },
    {
      stepNumber: 4,
      title: 'Convert Corrected FWHM β from Degrees to Radians',
      instruction:
        'For every recorded peak, divide 2θ by 2 to get θ, convert corrected β from degrees to radians using β (rad) = β (°) × π / 180, and compute x = 4 sin θ and y = β cos θ.',
      simulationNote:
        'Review the automatic radian conversion, 4 sin θ, and β cos θ columns in the observation table.',
      highlightPartKey: 'detector',
    },
    {
      stepNumber: 5,
      title: 'Construct the Williamson-Hall Plot & Interpret Positive Slope vs Scherrer',
      instruction:
        'Plot β cos θ (y-axis) versus 4 sin θ (x-axis) and fit a straight line β cos θ = Kλ / D + 4 ε sin θ. A positive slope proves lattice microstrain ε is present (unlike a Scherrer-only calculation, which assumes zero slope and lumps strain into size, thereby underestimating D). Extract ε from the slope and true crystallite size D = Kλ / intercept (with K = 0.9).',
      simulationNote:
        'Inspect the labelled slope and y-intercept on the Williamson-Hall plot and compare true D with the Scherrer-only apparent size in the unlocked Result.',
      highlightPartKey: 'detector',
    },
  ],
};

export default strainWilliamsonHallGuide;
