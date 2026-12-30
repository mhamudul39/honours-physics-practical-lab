import type { ExperimentLearningGuide } from '../guideShared';

const ramanSpectraGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'raman-laser',
      partKey: 'laserSource',
      banglaName: '532 nm Nd:YAG Laser Source & Safety Interlock',
      englishName: '532 nm Nd:YAG Laser Source & Safety Interlock',
      whatItDoes:
        'Emits a narrow-linewidth green monochromatic beam (λᵢ = 532.00 nm) that excites virtual electronic states in the sample, producing Rayleigh, Stokes, and anti-Stokes scattered light.',
      howToUse:
        'Keep the sample enclosure closed and wear 532 nm OD 4+ laser safety glasses before turning the laser key switch ON. Switch the laser OFF before swapping samples.',
      commonMistakes:
        'Opening the sample compartment while the laser is energized or looking toward shiny reflections from a silicon wafer.',
      beforeStarting:
        'Confirm the laser power is OFF, the enclosure lid is latched, and 532 nm laser safety glasses are worn.',
    },
    {
      id: 'raman-sample-cell',
      partKey: 'sampleCell',
      banglaName: 'Sample Stage (Quartz Cuvette / Silicon Wafer)',
      englishName: 'Sample Stage (Quartz Cuvette / Silicon Wafer)',
      whatItDoes:
        'Holds either liquid carbon tetrachloride (CCl₄) in a clear 10 mm quartz cuvette or a crystalline silicon wafer at the focal waist of the excitation laser.',
      howToUse:
        'Seat the sealed quartz cuvette cleanly in the holder with optical faces perpendicular to the beam and collection lens, or place the Si wafer flat on the backscattering stage.',
      commonMistakes:
        'Using fluorescent glass vials instead of optical quartz, or leaving smudges on cuvette walls that increase stray Rayleigh glare.',
      beforeStarting:
        'Check that the CCl₄ cuvette cap is tightly sealed and both optical windows are clean.',
    },
    {
      id: 'raman-notch-filter',
      partKey: 'notchFilter',
      banglaName: '532 nm Holographic Notch Filter',
      englishName: '532 nm Holographic Notch Filter',
      whatItDoes:
        'Selectively blocks the intense elastic Rayleigh scattering at 532.00 nm (Δν̃ = 0 cm⁻¹) by a factor of ~10⁶ while transmitting longer-wavelength Stokes and shorter-wavelength anti-Stokes Raman lines.',
      howToUse:
        'Verify the notch filter is locked normal to the collected scattered beam ahead of the spectrometer entrance slit.',
      commonMistakes:
        'Tilting or omitting the notch filter, which floods the CCD with Rayleigh light and buries the weak Raman peaks.',
      beforeStarting:
        'Confirm the 532 nm notch filter is mounted in the collection beam path before powering on the laser.',
    },
    {
      id: 'raman-spectrometer-ccd',
      partKey: 'spectrometerCcd',
      banglaName: 'Grating Spectrometer & Cooled CCD Detector',
      englishName: 'Grating Spectrometer & Cooled CCD Detector',
      whatItDoes:
        'Disperses the filtered scattered light by wavelength using a diffraction grating and records intensity across scattered wavelength λₛ (nm) and Raman shift Δν̃ (cm⁻¹).',
      howToUse:
        'First note the attenuated Rayleigh reference line at Δν̃ = 0 cm⁻¹ (532.00 nm), then locate the prominent Stokes peaks (longer λ, positive shift) and weaker anti-Stokes peaks (shorter λ, negative shift).',
      commonMistakes:
        'Recording the Rayleigh reference line as a vibrational Raman peak, or forgetting to convert wavelengths from nm to cm when computing Δν̃ = 1/λᵢ − 1/λₛ.',
      beforeStarting:
        'Wait for the CCD cooler to stabilize and confirm zero background dark counts before scanning.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Check laser safety & mount the sample',
      instruction:
        'Ensure the 532 nm laser is powered OFF. Put on OD 4+ green laser safety glasses, place the sealed CCl₄ quartz cuvette (or Si wafer) into the sample stage, and close the interlocked light-tight enclosure. Never look directly into the laser beam or specular reflections.',
      simulationNote:
        'Choose your sample (CCl₄ Liquid or Silicon Wafer) while laser power is OFF.',
      highlightPartKey: 'sampleCell',
    },
    {
      stepNumber: 2,
      title: 'Power on the 532 nm laser and check the Rayleigh reference',
      instruction:
        'Turn ON the 532 nm laser inside the closed enclosure. Verify that the 532 nm notch filter suppresses the intense elastic Rayleigh peak at λᵢ = 532.00 nm (Δν̃ = 0 cm⁻¹), leaving a clean reference marker at zero Raman shift.',
      simulationNote:
        'Turn the Laser Power ON and observe the suppressed Rayleigh reference at 0 cm⁻¹.',
      highlightPartKey: 'laserSource',
    },
    {
      stepNumber: 3,
      title: 'Distinguish Stokes and anti-Stokes scattering',
      instruction:
        'Inspect both sides of the Rayleigh line: Stokes lines appear at longer wavelengths (λₛ > 532 nm, positive Δν̃) where the molecule absorbs vibrational energy, while anti-Stokes lines appear at shorter wavelengths (λₛ < 532 nm, negative Δν̃) and are visibly weaker at room temperature.',
      simulationNote:
        'Scan across negative (anti-Stokes) and positive (Stokes) Raman shifts to compare peak heights.',
      highlightPartKey: 'notchFilter',
    },
    {
      stepNumber: 4,
      title: 'Record at least 3 Raman peaks including the main mode',
      instruction:
        'Align the spectrometer to at least 3 distinct Raman peaks and note each scattered wavelength λₛ (nm), Raman shift Δν̃ (cm⁻¹), and relative intensity (%). Make sure to capture the strong main Stokes peak: near 459 cm⁻¹ for CCl₄ (C–Cl symmetric stretch) or 520.5 cm⁻¹ for silicon.',
      simulationNote:
        'Tune onto at least 3 Raman peaks (including the main Stokes peak) and record each into the table.',
      highlightPartKey: 'spectrometerCcd',
    },
    {
      stepNumber: 5,
      title: 'Plot the Raman spectrum and verify Δν̃',
      instruction:
        'Plot Relative Intensity (%) against Raman Shift Δν̃ (cm⁻¹) with the Rayleigh reference at 0 cm⁻¹. Convert λᵢ and λₛ of the main Stokes peak from nm to cm and verify Δν̃ = (1/λᵢ − 1/λₛ) in cm⁻¹.',
      simulationNote:
        'Inspect the live Raman spectrum graph and confirm the force-constant peak marker.',
      highlightPartKey: 'spectrometerCcd',
    },
    {
      stepNumber: 6,
      title: 'Compute vibrational frequency ν, reduced mass μ, and force constant k',
      instruction:
        'Compute vibrational frequency ν = c × Δν̃ (c = 3.00 × 10¹⁰ cm/s). Find the reduced mass μ = m₁m₂/(m₁ + m₂) in u (for C–Cl: 12 × 35.5 / 47.5 = 8.968 u), convert to kg using 1 u = 1.66 × 10⁻²⁷ kg, evaluate k = 4π² μ ν² in N/m, and find percentage error against the accepted value.',
      simulationNote:
        'Review the step-by-step calculation and unlocked Result section once 3+ valid peaks are recorded.',
      highlightPartKey: 'spectrometerCcd',
    },
  ],
};

export default ramanSpectraGuide;
