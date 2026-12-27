import { ExperimentLearningGuide } from '../guideShared';

export const PE_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'pe-lamp',
      partKey: 'lightSource',
      banglaName: '',
      englishName: 'Mercury-Vapor Lamp & Intensity Iris',
      whatItDoes:
        'Emits intense discrete spectral lines from UV (365 nm) through yellow (577 nm) with an adjustable iris to vary photon flux without changing frequency.',
      howToUse:
        'Switch power ON after inspecting the housing, and test both 50% and 100% iris settings to confirm stopping potential V₀ is independent of light intensity.',
      commonMistakes:
        'Confusing higher lamp intensity (larger photocurrent) with higher photon energy.',
      beforeStarting: 'Confirm the mercury lamp and DC supply start in the OFF position.',
    },
    {
      id: 'pe-filter',
      partKey: 'opticalFilter',
      banglaName: '',
      englishName: 'Monochromatic Optical Filter Wheel',
      whatItDoes:
        'Selects a single narrow-band spectral line (365, 405, 436, 492, 546, or 577 nm) so incident light has a well-defined frequency f = c / λ.',
      howToUse:
        'Reset retarding voltage to 0.00 V whenever switching to a new filter wavelength, then sweep slowly upward to find its stopping potential.',
      commonMistakes:
        'Measuring only two closely spaced wavelengths instead of spanning UV-violet to green/yellow.',
      beforeStarting: 'Start with the shortest wavelength filter (365 nm) where stopping potential is largest.',
    },
    {
      id: 'pe-tube',
      partKey: 'photocellTube',
      banglaName: '',
      englishName: 'Vacuum Quartz Photocell Tube',
      whatItDoes:
        'Houses a photosensitive alkali/coated metal emitter cathode and a collector anode inside an evacuated quartz-window envelope.',
      howToUse:
        'Keep the same photocell installed for the full frequency sweep so work function φ stays constant across all readings.',
      commonMistakes:
        'Swapping photocell tubes mid-run mixes two different cathode work functions onto the same V₀ vs f line.',
      beforeStarting: 'Confirm the photocell housing is shielded from ambient room light.',
    },
    {
      id: 'pe-supply',
      partKey: 'retardingSupply',
      banglaName: '',
      englishName: 'Fine Retarding DC Supply & Voltmeter',
      whatItDoes:
        'Applies a finely variable reverse potential (0.00–2.00 V in 0.01 V steps) to decelerate emitted photoelectrons and measure V₀.',
      howToUse:
        'Increase retarding voltage gradually and use ±0.01 V fine steps near zero current to pinpoint the exact cutoff threshold V₀.',
      commonMistakes:
        'Overshooting far past cutoff where current is still 0.00 µA yields an artificially inflated stopping potential.',
      beforeStarting: 'Set retarding voltage to 0.00 V before switching power ON.',
    },
    {
      id: 'pe-ammeter',
      partKey: 'microammeter',
      banglaName: '',
      englishName: 'Sensitive Digital Microammeter (µA)',
      whatItDoes:
        'Measures the net photoelectron current reaching the collector anode down to 0.01 µA resolution.',
      howToUse:
        'Watch the current drop smoothly toward zero as retarding voltage rises; record V₀ at the exact instant I first reads 0.00 µA.',
      commonMistakes:
        'Recording V while nonzero photocurrent is still flowing.',
      beforeStarting: 'Verify the microammeter reads zero with power OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect Optical Alignment with Power OFF',
      instruction:
        'Check that the mercury lamp, filter slot, and vacuum quartz photocell are aligned inside the dark housing with both lamp and DC supply OFF.',
      highlightPartKey: 'photocellTube',
    },
    {
      stepNumber: 2,
      title: 'Switch Power ON & Select 365 nm Filter',
      instruction:
        'Turn ON the mercury lamp and retarding DC supply, insert the 365 nm UV-violet filter, and observe strong photocurrent on the microammeter at V = 0.00 V.',
      highlightPartKey: 'lightSource',
    },
    {
      stepNumber: 3,
      title: 'Dial Retarding Voltage to Exact Zero-Current Cutoff',
      instruction:
        'Slowly increase the reverse voltage V until the microammeter current just drops to 0.00 µA. Use fine 0.01 V steps so you do not overshoot past the threshold.',
      highlightPartKey: 'retardingSupply',
    },
    {
      stepNumber: 4,
      title: 'Test Intensity Invariance of Stopping Potential',
      instruction:
        'Toggle the lamp intensity iris between 50% and 100% and verify that photocurrent below cutoff changes proportionally while the exact cutoff voltage V₀ stays unchanged.',
      highlightPartKey: 'microammeter',
    },
    {
      stepNumber: 5,
      title: 'Record V₀ Across Multiple Monochromatic Filters',
      instruction:
        'Record (λ, f, V₀) for 365 nm, then reset V to 0.00 V and repeat exact cutoff measurements for 405, 436, 492, 546, and 577 nm filters.',
      highlightPartKey: 'opticalFilter',
    },
    {
      stepNumber: 6,
      title: 'Plot Stopping Potential V₀ vs Light Frequency f',
      instruction:
        'Inspect the straight-line plot of V₀ (V) versus frequency f (×10¹⁴ Hz) and verify the positive slope equals h/e.',
      highlightPartKey: 'photocellTube',
    },
    {
      stepNumber: 7,
      title: "Calculate Planck's Constant h from the Linear Slope",
      instruction:
        'Read the straight-line slope ΔV₀ / Δf (in V·s) and multiply by elementary charge e = 1.6022 × 10⁻¹⁹ C to obtain Planck’s constant h and compare with 6.626 × 10⁻³⁴ J·s.',
      highlightPartKey: 'retardingSupply',
    },
    {
      stepNumber: 8,
      title: 'Determine Work Function φ, Threshold f₀ & Power Down',
      instruction:
        'Use the negative vertical intercept (−φ/e) to find cathode work function φ (eV) and compute threshold frequency f₀ = φ / (h/e), then switch the mercury lamp and DC supply OFF.',
      highlightPartKey: 'lightSource',
    },
  ],
};

export default PE_LEARNING_GUIDE;
