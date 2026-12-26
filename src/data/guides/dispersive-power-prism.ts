import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'disp-spectral-lamp',
      partKey: 'spectralLamp',
      banglaName: 'Polychromatic Spectral Discharge Lamp (Hg / H)',
      englishName: 'Polychromatic Spectral Discharge Lamp (Hg / H)',
      whatItDoes:
        'Emits bright discrete spectral lines spanning the visible spectrum—Red (656.3 nm), Yellow (589.3 nm), Green (546.1 nm), Blue (486.1 nm), and Violet (435.8 nm)—allowing exact minimum-deviation measurement for each colour.',
      howToUse:
        'Keep the discharge lamp OFF while positioning the prism, then switch it ON to illuminate the collimator slit and isolate each spectral colour cleanly.',
      commonMistakes:
        'Confusing adjacent spectral lines (such as Blue and Violet) when reading the telescope angle.',
      beforeStarting:
        'Ensure the lamp switch is OFF until optical alignment is verified.',
    },
    {
      id: 'disp-collimator',
      partKey: 'collimator',
      banglaName: 'Collimator Tube & Narrow Slit',
      englishName: 'Collimator Tube & Narrow Slit',
      whatItDoes:
        'Produces a parallel composite beam of all spectral wavelengths emerging from a fine vertical slit so every colour enters the prism at the exact same angle of incidence.',
      howToUse:
        'Keep the slit as narrow as practical while staying bright so closely spaced spectral lines separate sharply without overlapping.',
      commonMistakes:
        'Widening the slit too far, which blurs neighbouring colours together and shifts the measured line centre.',
      beforeStarting:
        'Confirm both collimator and telescope are pre-adjusted for parallel light.',
    },
    {
      id: 'disp-flint-prism',
      partKey: 'flintPrism',
      banglaName: '60° Dense Flint Glass Prism (Same Prism)',
      englishName: '60° Dense Flint Glass Prism (Same Prism)',
      whatItDoes:
        'Refracts shorter wavelengths (Violet) more strongly than longer wavelengths (Red) because glass refractive index obeys Cauchy dispersion μ(λ) = A + B/λ², spreading the beam into a crisp spectrum.',
      howToUse:
        'Place the same 60° Dense Flint Glass prism centrally on the levelled prism table and fine-tune its rotation separately for each chosen spectral colour to hit exact minimum deviation.',
      commonMistakes:
        'Leaving the prism fixed at Yellow minimum deviation while measuring Red and Violet instead of re-tuning minimum deviation slightly for each colour.',
      beforeStarting:
        'Hold the prism only by its frosted top and bottom faces and verify prism angle A = 60.0°.',
    },
    {
      id: 'disp-spectrum-fan',
      partKey: 'spectrumFan',
      banglaName: 'Dispersed Visible Spectrum Fan (Red → Violet)',
      englishName: 'Dispersed Visible Spectrum Fan (Red → Violet)',
      whatItDoes:
        'Displays the angular separation between Red (least deviated, ~50.6°) and Violet (most deviated, ~54.5°), with Yellow (~51.4°) acting as the mean reference ray.',
      howToUse:
        'Identify Red at the least-deviated end, Yellow in the middle, and Violet at the most-deviated end before taking each vernier measurement.',
      commonMistakes:
        'Reversing Red and Violet values in the formula ω = (μ_v − μ_r) / (μ_y − 1), which produces a negative dispersive power.',
      beforeStarting:
        'Record the direct undeflected beam reading T₀ before inserting the prism.',
    },
    {
      id: 'disp-telescope',
      partKey: 'telescope',
      banglaName: 'Astronomical Telescope & Cross-Wire',
      englishName: 'Astronomical Telescope & Cross-Wire',
      whatItDoes:
        'Swings smoothly across the dispersed spectrum fan so you can align the vertical cross-wire precisely onto each spectral colour at its individual minimum deviation turning point.',
      howToUse:
        'For each colour, rotate the prism table slowly to find the exact minimum deviation turning point of that coloured line, align the cross-wire on its centre, and read the vernier scale.',
      commonMistakes:
        'Reading a spectral line while the prism is far from minimum deviation, which makes μ artificially too high.',
      beforeStarting:
        'Verify the cross-wire is sharply focused through the eyepiece.',
    },
    {
      id: 'disp-vernier',
      partKey: 'vernierScale',
      banglaName: 'Circular Main Scale & Vernier (1′ Precision)',
      englishName: 'Circular Main Scale & Vernier (1′ Precision)',
      whatItDoes:
        'Measures the minimum deviation angle D_m(λ) of each colour to 1 arcminute precision so small refractive index differences (μ_v − μ_r ≈ 0.038) can be calculated accurately.',
      howToUse:
        'Compute μ(λ) = sin((A + D_m(λ)) / 2) / sin(A / 2) to four decimal places for Red, Yellow, and Violet (and optional Green and Blue) before computing ω.',
      commonMistakes:
        'Rounding refractive indices too coarsely (e.g., to 2 decimal places), which destroys accuracy in the small difference μ_v − μ_r.',
      beforeStarting:
        'Check that the vernier scale reads consistently around the 50°–55° deviation band.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Keep the spectral lamp OFF and verify spectrometer alignment',
      instruction:
        'Confirm the discharge lamp is OFF while verifying the prism table is horizontal and the collimator and telescope are focused for parallel light using the same 60° Dense Flint Glass prism (A = 60.0°).',
      highlightPartKey: 'flintPrism',
    },
    {
      stepNumber: 2,
      title: 'Switch the spectral lamp ON and locate the dispersed spectrum',
      instruction:
        'Switch the polychromatic spectral lamp ON in front of the narrow collimator slit. With the prism oriented for refraction, swing the telescope to view the crisp bright spectrum fan from Red to Violet.',
      highlightPartKey: 'spectralLamp',
    },
    {
      stepNumber: 3,
      title: 'Tune minimum deviation for the Red spectral line (656.3 nm)',
      instruction:
        'Place the cross-wire on the Red line (least deviated), slowly rotate the prism table to locate its exact minimum deviation turning point, and record D_m(Red) to calculate μ_r.',
      highlightPartKey: 'spectrumFan',
    },
    {
      stepNumber: 4,
      title: 'Tune minimum deviation for the Yellow mean line (589.3 nm)',
      instruction:
        'Move the telescope onto the bright Yellow line, re-tune the prism table slightly until the Yellow line reaches its own minimum deviation turning point, and record D_m(Yellow) to calculate mean refractive index μ_y.',
      highlightPartKey: 'flintPrism',
    },
    {
      stepNumber: 5,
      title: 'Tune minimum deviation for the Violet spectral line (435.8 nm)',
      instruction:
        'Swing the telescope to the Violet line (most deviated), fine-tune the prism table to its minimum deviation turning point, and record D_m(Violet) to calculate μ_v.',
      highlightPartKey: 'telescope',
    },
    {
      stepNumber: 6,
      title: 'Measure Green (546.1 nm) and Blue (486.1 nm) lines for a smooth dispersion curve',
      instruction:
        'Optionally tune minimum deviation for the Green and Blue lines as well to trace how refractive index μ increases steeply as wavelength λ decreases across the visible spectrum.',
      highlightPartKey: 'vernierScale',
    },
    {
      stepNumber: 7,
      title: 'Plot refractive index μ against wavelength λ',
      instruction:
        'Plot the measured refractive index μ on the vertical axis against wavelength λ (nm) on the horizontal axis, observing the characteristic Cauchy dispersion curve sloping downward from Violet to Red.',
      highlightPartKey: 'spectrumFan',
    },
    {
      stepNumber: 8,
      title: 'Calculate dispersive power ω and switch the spectral lamp OFF',
      instruction:
        'Compute dispersive power ω = (μ_v − μ_r) / (μ_y − 1) keeping four decimal places for every μ value, compare with the theoretical dense flint glass value (≈ 0.058), and switch the spectral lamp OFF.',
      highlightPartKey: 'spectralLamp',
    },
  ],
};

export default guide;
