import type { ExperimentLearningGuide } from '../guideShared';

const thinFilmInterferenceGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'uv-vis-monochromator',
      partKey: 'monochromator',
      banglaName: 'UV-Visible Monochromator',
      englishName: 'Halogen-Tungsten Source & Grating Monochromator (400–900 nm)',
      whatItDoes:
        'Disperses broadband white light into a narrow monochromatic wavelength beam tunable smoothly from 400 nm (violet) to 900 nm (near-infrared) for normal-incidence transmittance scanning.',
      howToUse:
        'Power ON the spectrophotometer, zero the baseline with an uncoated blank glass slide, then sweep wavelength λ across 400–900 nm to locate successive interference maxima and minima.',
      commonMistakes:
        'Scanning before powering ON or failing to zero with the blank glass substrate, leaving substrate reflection losses inside the spectrum.',
      beforeStarting:
        'Confirm the spectrophotometer starts powered OFF and check that the sample compartment cover is closed.',
    },
    {
      id: 'thin-film-stage',
      partKey: 'filmStage',
      banglaName: 'Thin-Film Slide & Blank Reference',
      englishName: 'Perpendicular Thin-Film Holder & Uncoated Blank Glass Slide',
      whatItDoes:
        'Holds either the uncoated blank glass substrate (for 100% T baseline reference) or the coated dielectric film (ZnO or TiO₂) strictly normal to the beam so top air–film and bottom film–glass reflections interfere with optical path difference 2 n d.',
      howToUse:
        'Zero 100% T with the blank glass slide first, then mount the coated thin-film slide perpendicular to the light path while handling it strictly by its edges.',
      commonMistakes:
        'Tilting the slide away from normal incidence or touching the coated face with bare fingers, which scatters light and washes out fringe contrast.',
      beforeStarting:
        'Verify the film refractive index n (ZnO: 2.00; TiO₂: 2.35) and confirm the slide surface is clean and dust-free.',
    },
    {
      id: 'photodiode-detector',
      partKey: 'detector',
      banglaName: 'Photodiode Transmittance Detector',
      englishName: 'Silicon Photodiode Detector & Digital %T Readout',
      whatItDoes:
        'Measures the transmitted light intensity I relative to the blank glass reference I₀ and displays optical transmittance (%T = 100 × I / I₀) at each wavelength λ.',
      howToUse:
        'Watch %T oscillate sinusoidally as λ changes: stop cleanly on true local peaks (transmittance maxima, 2 n d = m λ) and troughs (transmittance minima, 2 n d = (m + ½) λ) to log each extremum.',
      commonMistakes:
        'Recording mid-slope points instead of true extrema, or miscounting the fringe order difference m between two recorded extrema.',
      beforeStarting:
        'Check that the blank glass calibration reads 100% T before scanning the coated film.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Power ON the Spectrophotometer & Zero with Blank Glass',
      instruction:
        'Confirm the UV-Visible spectrophotometer starts powered OFF, then switch ON the lamp and monochromator. Place an uncoated blank glass substrate in the beam path and run a 100% T baseline auto-zero so glass surface reflections are subtracted before scanning the thin film.',
      simulationNote:
        'Click Power ON, then click "Zero with Blank Glass" to calibrate the 100% T reference baseline.',
      highlightPartKey: 'monochromator',
    },
    {
      stepNumber: 2,
      title: 'Mount the Thin Film Perpendicular to the Incident Beam',
      instruction:
        'Mount the ZnO (n = 2.00) or TiO₂ (n = 2.35) coated glass slide strictly at normal incidence (θ = 0°). Light reflecting from the top air–film interface and the bottom film–glass interface travels an extra optical path length 2 n d inside the film and interferes.',
      simulationNote:
        'Select either the ZnO Thin Film or TiO₂ Anatase Thin Film slide and inspect the magnified two-ray reflection diagram.',
      highlightPartKey: 'filmStage',
    },
    {
      stepNumber: 3,
      title: 'Scan 400–900 nm & Observe Interference Fringe Spacing',
      instruction:
        'Sweep the monochromator across the transparent visible region (400–900 nm) and observe the sinusoidal transmittance oscillations. Notice that a thicker film increases the optical path difference 2 n d, packing more interference fringes closer together in wavelength, and fringes always pack tighter toward shorter wavelengths.',
      simulationNote:
        'Sweep the wavelength slider or use the peak/trough quick-tune buttons across 400–900 nm.',
      highlightPartKey: 'detector',
    },
    {
      stepNumber: 4,
      title: 'Record At Least 6 Fringe Extrema Spanning ≥ 150 nm',
      instruction:
        'Carefully tune onto successive transmittance maxima (2 n d = m λ) and minima (2 n d = (m + ½) λ) and log at least 6 distinct extrema spanning at least 150 nm across the visible spectrum.',
      simulationNote:
        'Record at least 6 peaks/troughs across ≥ 150 nm without duplicating wavelengths.',
      highlightPartKey: 'detector',
    },
    {
      stepNumber: 5,
      title: 'Pair Extrema & Compute Film Thickness d in nm and μm',
      instruction:
        'Pair consecutive maxima (and consecutive minima), count the integer fringe cycles m between λ₁ and λ₂, and compute d = m λ₁ λ₂ / [2 n (λ₁ − λ₂)] for every pair. Average all pair values to obtain the mean film thickness in nanometres (nm) and micrometres (1 μm = 1000 nm), and verify percentage error.',
      simulationNote:
        'Inspect the pairwise thickness consistency chart, mean thickness line, step-by-step calculation, and Result once unlocked.',
      highlightPartKey: 'filmStage',
    },
  ],
};

export default thinFilmInterferenceGuide;
