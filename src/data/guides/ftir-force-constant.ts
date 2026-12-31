import type { ExperimentLearningGuide } from '../guideShared';

const ftirForceConstantGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'ir-source-interferometer',
      partKey: 'interferometer',
      banglaName: 'Globar IR Source & Michelson Interferometer',
      englishName: 'SiC Globar Source & Scanning Michelson Interferometer',
      whatItDoes:
        'Emits broadband mid-infrared radiation (4000–400 cm⁻¹) and modulates every wavenumber simultaneously via a beamsplitter and moving mirror, producing an interferogram converted to a spectrum by Fourier transform.',
      howToUse:
        'Power ON the FTIR bench and allow the Globar source and internal He–Ne calibration laser to stabilize before running the background scan.',
      commonMistakes:
        'Skipping the background scan or vibrating the optical bench during mirror movement.',
      beforeStarting:
        'Verify the FTIR spectrometer starts powered OFF and the desiccated optics housing is sealed.',
    },
    {
      id: 'sample-holder',
      partKey: 'sampleCell',
      banglaName: 'KBr Pellet / NaCl Salt Plate Holder',
      englishName: 'IR-Transparent KBr Pellet or NaCl Salt Plate Stage',
      whatItDoes:
        'Holds either a thin capillary liquid film between polished NaCl salt plates or a pressed solid KBr pellet in the IR beam. KBr is used because it is an ionic crystal completely transparent across 4000–400 cm⁻¹ with zero organic absorption bands.',
      howToUse:
        'First scan the empty beam or pure blank KBr pellet as background (100% T reference), then insert the sample slide or KBr pellet without touching its optical faces.',
      commonMistakes:
        'Exposing hygroscopic KBr/NaCl to moisture (creating false O–H absorption) or loading too much sample so peaks saturate at 0% T.',
      beforeStarting:
        'Keep KBr pellets and NaCl plates dry and clean; verify the sample film is thin and uniform.',
    },
    {
      id: 'dtgs-detector',
      partKey: 'detector',
      banglaName: 'DTGS IR Detector & FFT Processor',
      englishName: 'Pyroelectric DTGS Detector & Transmittance Spectrum Display',
      whatItDoes:
        'Measures the transmitted interferogram, applies Fast Fourier Transform (FFT), and ratios sample against background to display Transmittance (%T) vs Wavenumber (4000–400 cm⁻¹).',
      howToUse:
        'Scan from 4000 cm⁻¹ (functional group region, > 1500 cm⁻¹) down to 400 cm⁻¹ (fingerprint region, < 1500 cm⁻¹) and read each dip wavenumber ν̃ (cm⁻¹) and %T.',
      commonMistakes:
        'Confusing transmittance dips (downward peaks in %T) with upward absorbance peaks or forgetting to convert cm⁻¹ to Hz via c = 3.00 × 10¹⁰ cm/s.',
      beforeStarting:
        'Confirm the wavenumber axis runs from 4000 to 400 cm⁻¹ and background subtraction is active.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Power ON the FTIR Spectrometer & Run a Background Scan',
      instruction:
        'Confirm the FTIR bench starts powered OFF, then switch ON the IR Globar source and interferometer. Acquire a background scan of the empty beam (or pure blank KBr pellet) across 4000–400 cm⁻¹ to remove atmospheric CO₂ and H₂O bands.',
      simulationNote:
        'Click Power ON, then click "Run Background Scan (KBr / Air)" before recording any sample bands.',
      highlightPartKey: 'interferometer',
    },
    {
      stepNumber: 2,
      title: 'Prepare & Mount the Sample (NaCl Salt Plates or Pressed KBr Pellet)',
      instruction:
        'Mount either a thin liquid film pressed between dry NaCl salt plates or a solid sample pressed in IR-transparent KBr (1 mg sample : 100 mg dry KBr). KBr is chosen because it has no covalent bonds absorbing between 4000 and 400 cm⁻¹.',
      simulationNote:
        'Choose either the Organic Acid Liquid Film (NaCl plates) or Benzoic Acid Solid (KBr pellet).',
      highlightPartKey: 'sampleCell',
    },
    {
      stepNumber: 3,
      title: 'Scan Functional Group (> 1500 cm⁻¹) & Fingerprint (< 1500 cm⁻¹) Regions',
      instruction:
        'Scan the transmittance spectrum from 4000 cm⁻¹ down to 400 cm⁻¹. Note that bands above 1500 cm⁻¹ form the functional group region (O–H near 3400, C–H near 2920, strong C=O near 1715 cm⁻¹) while bands below 1500 cm⁻¹ form the fingerprint region (such as C–O stretch near 1050 cm⁻¹). Stronger bonds and lighter atoms give higher wavenumbers—which is why light-atom O–H appears near 3400 cm⁻¹ while heavier C=O appears near 1715 cm⁻¹.',
      simulationNote:
        'Tune onto at least 4 absorption dips (including the strong C=O peak), pick the matching functional group label, and click "Record Absorption Peak".',
      highlightPartKey: 'detector',
    },
    {
      stepNumber: 4,
      title: 'Compute Vibrational Frequency ν, Reduced Mass μ, and Force Constant k',
      instruction:
        'From the recorded C=O peak wavenumber ν̃ (cm⁻¹), compute ν = c · ν̃ with c = 3.00 × 10¹⁰ cm/s. Calculate the C=O reduced mass μ = (12 × 16) / (12 + 16) u = 6.8571 u and convert to kg using 1 u = 1.66 × 10⁻²⁷ kg. Finally calculate k = 4π² μ ν² (in N/m) and compare with the accepted force constant.',
      simulationNote:
        'Inspect the labelled FTIR transmittance graph (4000 → 400 cm⁻¹) and the unlocked step-by-step unit conversions and Result.',
      highlightPartKey: 'detector',
    },
  ],
};

export default ftirForceConstantGuide;
