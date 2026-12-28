import type { ExperimentLearningGuide } from '../guideShared';

export const XRAY_BRAGG_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'xrd-source',
      partKey: 'xraySource',
      banglaName: '',
      englishName: 'Monochromatic X-Ray Tube & Collimator',
      whatItDoes:
        'Generates characteristic monochromatic X-rays of known wavelength λ (such as Cu Kα = 1.5406 Å or Mo Kα = 0.7107 Å) collimated into a narrow beam through lead slits.',
      howToUse:
        'Select the target anode wavelength (or enter λ in angstroms) while HV power is OFF, then close the interlock shield before energizing the tube.',
      commonMistakes:
        'Using the wrong wavelength λ in Bragg’s law (for example, mixing Cu Kα and Mo Kα values), which causes a large systematic error in d.',
      beforeStarting:
        'Confirm the tube HV power is OFF and verify the exact characteristic Kα wavelength of the anode target.',
    },
    {
      id: 'xrd-crystal',
      partKey: 'crystalStage',
      banglaName: '',
      englishName: 'Crystal Sample on θ Goniometer Stage',
      whatItDoes:
        'Holds the single crystal (such as NaCl (200), KCl (200), Si (111), or Calcite (104)) at the exact center of the goniometer circle and rotates by glancing angle θ.',
      howToUse:
        'Mount the cleaved crystal face flush with the goniometer reference plane so the incident X-ray beam strikes the center of the crystal at angle θ.',
      commonMistakes:
        'Switching crystal samples mid-scan without clearing previous peak readings or restoring the recorded crystal setup.',
      beforeStarting:
        'Check that the crystal face is clean, centered on the axis of rotation, and coupled in θ–2θ mode.',
    },
    {
      id: 'xrd-detector',
      partKey: 'detectorArm',
      banglaName: '',
      englishName: 'Rotating 2θ Detector Arm & Receiving Slit',
      whatItDoes:
        'Sweeps a Geiger-Müller or scintillation detector along the goniometer arc at angle 2θ relative to the incident beam direction to capture diffracted X-rays.',
      howToUse:
        'Scan 2θ steadily from low angle toward high angle; slow to fine 0.05°–0.1° increments whenever the intensity rises sharply to pinpoint the exact peak maximum.',
      commonMistakes:
        'Confusing the goniometer reading 2θ with the Bragg glancing angle θ = 2θ/2 when substituting into 2d sin θ = nλ.',
      beforeStarting:
        'Check the angular zero alignment and confirm the arm moves freely across 10°–135°.',
    },
    {
      id: 'xrd-counter',
      partKey: 'intensityCounter',
      banglaName: '',
      englishName: 'Digital Ratemeter / Counter (cps)',
      whatItDoes:
        'Counts X-ray photons entering the detector per second (counts per second, cps) to distinguish sharp Bragg diffraction maxima from low Bremsstrahlung background.',
      howToUse:
        'Watch the ratemeter bar and digital count while rotating 2θ; record each peak only at its maximum count rate along with its diffraction order n.',
      commonMistakes:
        'Recording background counts away from a peak or failing to increment diffraction order n (1, 2, 3) on successive peaks.',
      beforeStarting:
        'Verify the counter reads blank/standby while X-ray HV power is OFF.',
    },
    {
      id: 'xrd-hv-power',
      partKey: 'hvPowerSupply',
      banglaName: '',
      englishName: 'X-Ray Tube HV Power Supply & Interlock',
      whatItDoes:
        'Controls the high-voltage accelerating supply (typically 30–40 kV) that energizes X-ray emission from the anode tube.',
      howToUse:
        'Keep HV Power OFF while selecting the crystal or wavelength; switch ON only when ready to sweep 2θ and record peaks.',
      commonMistakes:
        'Trying to scan for peaks or record readings while HV Power is still switched OFF.',
      beforeStarting:
        'Verify the HV Power indicator starts in the safe OFF position.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Verify Radiation Shield & Select Crystal Sample',
      instruction:
        'With X-ray Tube HV Power OFF, inspect the crystal specimen (such as NaCl (200) or Si (111)) mounted centrally on the goniometer stage and confirm the radiation shield is closed.',
      highlightPartKey: 'crystalStage',
    },
    {
      stepNumber: 2,
      title: 'Set Monochromatic X-Ray Wavelength λ',
      instruction:
        'Verify the X-ray tube anode target and enter its characteristic wavelength λ in angstroms (for example, Cu Kα = 1.5406 Å or Mo Kα = 0.7107 Å).',
      highlightPartKey: 'xraySource',
    },
    {
      stepNumber: 3,
      title: 'Energize X-Ray Tube HV Power',
      instruction:
        'Switch the X-ray Tube HV Power ON to project the collimated X-ray beam onto the crystal planes and activate the scintillation counter.',
      highlightPartKey: 'hvPowerSupply',
    },
    {
      stepNumber: 4,
      title: 'Sweep 2θ to Locate the First-Order Peak (n = 1)',
      instruction:
        'Rotate the coupled θ–2θ goniometer from low angle upward while watching the ratemeter. When intensity surges sharply above background, fine-tune 2θ to the exact maximum and note 2θ₁ and θ₁ = 2θ₁/2.',
      highlightPartKey: 'detectorArm',
    },
    {
      stepNumber: 5,
      title: 'Record Peak Order n, Angle θ & Intensity',
      instruction:
        'With the detector centered on the first-order apex, set diffraction order n = 1 and log (n, 2θ, θ, Intensity) into the observation table.',
      highlightPartKey: 'intensityCounter',
    },
    {
      stepNumber: 6,
      title: 'Locate Higher-Order Bragg Peaks (n = 2, 3)',
      instruction:
        'Continue sweeping 2θ to higher angles to detect the second-order (n = 2) and third-order (n = 3) maxima, updating order n before logging each distinct peak.',
      highlightPartKey: 'detectorArm',
    },
    {
      stepNumber: 7,
      title: 'Plot Intensity vs 2θ & Compute Lattice Spacing d',
      instruction:
        'Inspect the Intensity vs 2θ diffractogram with marked peaks and calculate d = nλ / (2 sin θ) in angstroms for every recorded order, then take the mean spacing d.',
      highlightPartKey: 'intensityCounter',
    },
    {
      stepNumber: 8,
      title: 'Identify Crystal Plane & Power Down Safely',
      instruction:
        'Compare your mean lattice spacing d with standard crystal plane spacings to identify the diffracting plane (hkl), compute percentage error, and switch X-ray HV Power OFF.',
      highlightPartKey: 'hvPowerSupply',
    },
  ],
};

export default XRAY_BRAGG_LEARNING_GUIDE;
