import type { ExperimentLearningGuide } from '../guideShared';

const bandGapTaucPlotGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'uv-vis-source',
      partKey: 'uvVisSource',
      banglaName: 'UV-Vis Dual Lamp Source',
      englishName: 'Deuterium (UV) & Tungsten-Halogen (Visible) Light Source',
      whatItDoes:
        'Provides continuous broadband light across the full 300–800 nm spectrum. The deuterium arc lamp supplies ultraviolet wavelengths (300–360 nm) while the tungsten-halogen lamp supplies visible and near-infrared wavelengths (360–800 nm).',
      howToUse:
        'Switch the spectrophotometer power ON and allow 15–20 minutes of lamp warm-up before taking any scan so the source radiance stays stable across the lamp changeover wavelength.',
      commonMistakes:
        'Scanning immediately after power-on before the deuterium lamp stabilizes, which causes baseline drift and noisy absorbance near the UV absorption edge.',
      beforeStarting:
        'Verify the lamp power switch starts OFF and check that the source compartment cover is latched.',
    },
    {
      id: 'monochromator',
      partKey: 'monochromator',
      banglaName: 'Grating Monochromator',
      englishName: 'Czerny-Turner Grating Monochromator',
      whatItDoes:
        'Disperses white light from the lamp and rotates a diffraction grating to select a narrow monochromatic band of wavelength λ (bandwidth ≈ 1–2 nm) directed onto the sample.',
      howToUse:
        'Set the desired scan wavelength λ (in nm) from 800 nm down to 300 nm, using coarse steps in the transparent visible region and fine 10 nm steps across the steep UV absorption edge.',
      commonMistakes:
        'Using overly wide wavelength steps (such as 50 nm) across the absorption edge, which leaves too few points in the linear Tauc region for an accurate extrapolation.',
      beforeStarting:
        'Confirm the wavelength calibration is verified at a known emission line and the slit width is kept constant throughout the experiment.',
    },
    {
      id: 'sample-stage',
      partKey: 'sampleStage',
      banglaName: 'Sample & Blank Glass Holder',
      englishName: 'Thin-Film Sample Compartment & Blank Glass Reference',
      whatItDoes:
        'Holds the semiconductor thin film (ZnO or TiO₂ coated on glass) perpendicular to the monochromatic beam, alongside an identical uncoated blank glass substrate used for baseline subtraction.',
      howToUse:
        'Insert the uncoated blank glass substrate first and press Auto-Zero to record the reference baseline across 300–800 nm. Then replace it with the semiconductor thin-film slide (noting its known film thickness t) without touching the coated face.',
      commonMistakes:
        'Skipping the blank glass baseline correction, mounting the slide at an angle (changing path length), or leaving fingerprints on the coated glass surface.',
      beforeStarting:
        'Clean the blank glass gently with optical tissue and confirm the film thickness t (in nm) from the substrate label or profilometer sheet.',
    },
    {
      id: 'photodetector',
      partKey: 'photodetector',
      banglaName: 'Photodiode Detector & Readout',
      englishName: 'Silicon Photodiode Detector & Absorbance Readout',
      whatItDoes:
        'Measures the transmitted beam intensity I relative to the blank reference intensity I₀ and computes base-10 absorbance A = log₁₀(I₀ / I) and percent transmittance T = 100 × 10⁻ᴬ.',
      howToUse:
        'Wait for the absorbance display to settle at each wavelength before logging A, especially in the UV region where high absorbance reduces detector photocurrent.',
      commonMistakes:
        'Recording absorbance while the sample compartment lid is open, letting stray room light reach the photodiode and artificially lowering high-absorbance readings.',
      beforeStarting:
        'Keep the sample compartment lid closed during every baseline and sample measurement.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the Apparatus & Power ON the Spectrophotometer',
      instruction:
        'Confirm the spectrophotometer starts powered OFF, close the sample compartment lid, and switch ON the UV-Visible lamps. Allow the deuterium UV lamp and tungsten-halogen visible lamp to stabilize before taking measurements.',
      simulationNote:
        'Click the Spectrophotometer Power button to energize the UV-Vis lamps.',
      highlightPartKey: 'uvVisSource',
    },
    {
      stepNumber: 2,
      title: 'Perform Blank Glass Baseline Correction',
      instruction:
        'Place the uncoated blank glass substrate—identical to the substrate carrying the semiconductor film—into the beam path and run the baseline auto-zero calibration across 300–800 nm. This measures glass absorption and surface reflection so that subsequent readings give A = 0.000 for bare glass and isolate the thin film absorbance alone.',
      simulationNote:
        'Click "Zero Baseline (Blank Glass)" after powering ON so the blank glass absorbance is subtracted.',
      highlightPartKey: 'sampleStage',
    },
    {
      stepNumber: 3,
      title: 'Mount the Thin Film & Record Film Thickness',
      instruction:
        'Remove the blank glass, note the known thickness t of the semiconductor thin film (ZnO or TiO₂ anatase) in nanometers, and mount the coated glass slide perpendicular to the monochromatic beam with the lid closed.',
      simulationNote:
        'Select either ZnO or TiO₂ and note the film thickness t (converted to cm using 1 nm = 10⁻⁷ cm).',
      highlightPartKey: 'sampleStage',
    },
    {
      stepNumber: 4,
      title: 'Scan 300–800 nm with Closer Spacing Near the Absorption Edge',
      instruction:
        'Scan the monochromator from the visible transparent region (800 nm) down into the ultraviolet (300 nm) and record absorbance A at least at 10 distinct wavelengths. Take wider steps (50–100 nm) where the film is transparent, then switch to fine 10 nm steps across the absorption edge (roughly 410–310 nm) where absorbance rises sharply.',
      simulationNote:
        'Tune the wavelength slider or preset wavelength buttons and record at least 10 distinct wavelengths spanning both the transparent tail and the sharp UV absorption edge.',
      highlightPartKey: 'monochromator',
    },
    {
      stepNumber: 5,
      title: 'Compute Photon Energy, Absorption Coefficient, and Tauc Ordinate',
      instruction:
        'For each reading, convert wavelength to photon energy E = hν = 1240 / λ (eV), convert film thickness t to cm, compute the absorption coefficient α = 2.303 A / t (cm⁻¹), and evaluate (α hν)². The exponent is 2 for a direct allowed transition because the joint density of states scales as (hν − Eg)¹⁄², whereas an indirect allowed transition involves phonon momentum assistance and uses exponent 1/2, plotting (α hν)¹⁄² instead.',
      simulationNote:
        'Inspect the automatically computed E (eV), α (cm⁻¹), and (α hν)² columns in the observation table as you add readings.',
      highlightPartKey: 'photodetector',
    },
    {
      stepNumber: 6,
      title: 'Fit Only the Linear Region Above the Edge & Extrapolate to Eg',
      instruction:
        'Plot Absorbance vs Wavelength to locate the edge, then plot (α hν)² versus photon energy hν. Fit a straight line strictly to the linear high-absorption region above the edge—excluding the flat transparent baseline and curved sub-bandgap Urbach tail—and extrapolate that line to (α hν)² = 0. Read the energy-axis intercept as Eg and calculate the percentage error against the accepted value.',
      simulationNote:
        'Check the fitted straight line and marked Eg intercept on the Tauc plot, then review the unlocked step-by-step calculation and Result.',
      highlightPartKey: 'photodetector',
    },
  ],
};

export default bandGapTaucPlotGuide;
