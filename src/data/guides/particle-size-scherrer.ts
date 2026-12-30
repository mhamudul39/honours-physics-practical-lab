import type { ExperimentLearningGuide } from '../guideShared';

const particleSizeScherrerGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sch-tube',
      partKey: 'xrayTube',
      banglaName: 'Cu Kα X-Ray Tube & Safety Enclosure',
      englishName: 'Cu Kα X-Ray Tube & Safety Enclosure',
      whatItDoes:
        'Emits monochromatic Cu Kα X-rays (λ = 1.5406 Å = 0.15406 nm) through precision divergence slits inside an interlocked lead-shielded cabinet.',
      howToUse:
        'Ensure the safety cabinet is closed before switching on high-voltage X-ray power. Turn X-ray power OFF whenever swapping between the standard silicon reference and the nanopowder holder.',
      commonMistakes:
        'Using λ in angstroms (1.5406) while expecting D in nanometers (0.15406 nm), which shifts the answer by a factor of 10.',
      beforeStarting:
        'Confirm radiation safety interlocks are closed and slit widths remain identical for both the standard and sample scans.',
    },
    {
      id: 'sch-stage',
      partKey: 'sampleStage',
      banglaName: 'Goniometer Stage (Standard Si & Nanopowder Holders)',
      englishName: 'Goniometer Stage (Standard Si & Nanopowder Holders)',
      whatItDoes:
        'Positions either the large-crystallite silicon standard (for instrumental broadening βᵢ) or the ZnO / TiO₂ nanopowder specimen accurately at the θ–2θ axis.',
      howToUse:
        'Mount the large-crystallite Si reference first to measure βᵢ, then swap in the flat-packed nanopowder specimen without changing diffractometer slit settings.',
      commonMistakes:
        'Skipping the instrumental standard measurement or changing slit widths between the standard scan and the nanopowder scan.',
      beforeStarting:
        'Press both powder samples flat and flush with the holder rim to prevent asymmetric peak broadening.',
    },
    {
      id: 'sch-analyzer',
      partKey: 'fwhmAnalyzer',
      banglaName: 'Detector & Digital FWHM Peak-Width Analyzer',
      englishName: 'Detector & Digital FWHM Peak-Width Analyzer',
      whatItDoes:
        'Records diffracted X-ray intensity versus 2θ and measures each peak’s full width at half maximum (FWHM, βₘ in degrees) at 50% of peak height.',
      howToUse:
        'Scan across each Bragg peak slowly with fine angular steps, read the peak center 2θ and measured FWHM βₘ in degrees, and tabulate at least 4 distinct sample peaks.',
      commonMistakes:
        'Forgetting to convert corrected β from degrees to radians before applying D = K λ / (β cos θ), or reading peak width at the base instead of half maximum.',
      beforeStarting:
        'Verify the detector counter is set to fine step-scan resolution (≤ 0.02° step) so narrow peaks are resolved cleanly.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Mount the large-crystallite silicon standard and power ON safely',
      instruction:
        'With X-ray power OFF, load the annealed large-crystallite silicon standard onto the goniometer, close the interlocked lead-glass door, and energize the Cu Kα X-ray generator (λ = 0.15406 nm).',
      simulationNote:
        'Select Standard Reference (Si) mode and switch X-Ray Generator Power ON.',
      highlightPartKey: 'xrayTube',
    },
    {
      stepNumber: 2,
      title: 'Measure instrumental broadening βᵢ from the standard peak',
      instruction:
        'Scan across the sharp Si (1 1 1) reflection near 2θ = 28.44° and measure its full width at half maximum (FWHM). Because the standard crystallites are huge (> 1 μm), this width equals the instrumental broadening βᵢ in degrees.',
      simulationNote:
        'Align to the Si (1 1 1) standard peak at 28.44° and record the instrumental FWHM βᵢ.',
      highlightPartKey: 'fwhmAnalyzer',
    },
    {
      stepNumber: 3,
      title: 'Mount the nanopowder sample and record at least 4 broadened peaks',
      instruction:
        'Switch to the nanopowder specimen (ZnO or TiO₂) keeping the exact same slit geometry. Scan from 20° to 70° and record peak position 2θ and measured FWHM βₘ (in degrees) for at least 4 clean reflections. Notice that smaller crystallites give noticeably broader peaks.',
      simulationNote:
        'Switch to Nanopowder Sample mode, choose ZnO or TiO₂, and record at least 4 peaks.',
      highlightPartKey: 'sampleStage',
    },
    {
      stepNumber: 4,
      title: 'Subtract instrumental broadening in quadrature',
      instruction:
        'For each recorded sample peak, remove the diffractometer’s instrumental width using Gaussian quadrature: β(°) = √(βₘ² − βᵢ²).',
      simulationNote:
        'Check the instrumental correction step in the calculation once unlocked.',
      highlightPartKey: 'fwhmAnalyzer',
    },
    {
      stepNumber: 5,
      title: 'Convert corrected FWHM β from degrees to radians',
      instruction:
        'Multiply each corrected peak width β(°) by π / 180 to obtain β(rad). Always double-check this conversion—leaving β in degrees is the most common mistake and shrinks D by 57.3×.',
      simulationNote:
        'Inspect the explicit degree-to-radian column and step in the calculation below.',
      highlightPartKey: 'fwhmAnalyzer',
    },
    {
      stepNumber: 6,
      title: 'Compute crystallite size D per peak, average, and compare',
      instruction:
        'Halve 2θ to get θ, evaluate D = K λ / (β cos θ) with K = 0.9 and λ = 0.15406 nm for every peak, and average all D values. Compare your mean crystallite size with the stated sample value to find percentage error, then switch X-ray power OFF.',
      simulationNote:
        'Review the FWHM profile graph, crystallite size bar chart, Calculation, and Result sections below.',
      highlightPartKey: 'sampleStage',
    },
  ],
};

export default particleSizeScherrerGuide;
