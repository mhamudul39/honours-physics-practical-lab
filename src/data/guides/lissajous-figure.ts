import type { ExperimentLearningGuide } from '../guideShared';

const lissajousFigureGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'lf-cro',
      partKey: 'oscilloscope',
      banglaName: 'Cathode Ray Oscilloscope (X–Y Mode)',
      englishName: 'Cathode Ray Oscilloscope (X–Y Mode)',
      whatItDoes:
        'Plots Channel Y voltage directly against Channel X voltage on a calibrated 8×8 phosphor graticule so stationary Lissajous patterns and ellipse intercepts can be measured.',
      howToUse:
        'Select X–Y mode, centre the electron beam at the origin (0, 0) with grounded inputs, and adjust X and Y gains so the pattern sits symmetrically inside the grid.',
      commonMistakes:
        'Leaving the CRO in Y–t time-base mode or failing to centre the ellipse on the origin before reading y_intercept.',
      beforeStarting:
        'Verify the CRO power switch starts OFF, focus/intensity are moderate, and X–Y mode is engaged.',
    },
    {
      id: 'lf-genx',
      partKey: 'genX',
      banglaName: 'Function Generator X (Known f_x)',
      englishName: 'Function Generator X (Known f_x)',
      whatItDoes:
        'Supplies a calibrated sinusoidal reference voltage of known variable frequency f_x to the horizontal (X) deflection channel of the oscilloscope.',
      howToUse:
        'Sweep the frequency dial slowly until the drifting Lissajous trace stops rotating and locks into a crisp stationary figure.',
      commonMistakes:
        'Recording f_x while the pattern is still drifting or rotating slowly.',
      beforeStarting:
        'Select clean sine-wave output and confirm its BNC cable is plugged firmly into Channel X.',
    },
    {
      id: 'lf-geny',
      partKey: 'genY',
      banglaName: 'Channel Y Source / Second Generator (f_y)',
      englishName: 'Channel Y Source / Second Generator (f_y)',
      whatItDoes:
        'Feeds the unknown sinusoidal signal (whose frequency f_y and phase φ are to be measured) or a second synchronized generator for fixed-ratio verification into Channel Y.',
      howToUse:
        'Connect the unknown source to Channel Y to measure f_y and φ, or switch to the second generator to test a fixed ratio n_x : n_y across multiple f_x values.',
      commonMistakes:
        'Overdriving Channel Y amplitude so the peaks clip outside the top and bottom edges of the CRT graticule.',
      beforeStarting:
        'Check that the Channel Y input coupling is set to AC and vertical gain keeps the pattern inside the screen.',
    },
    {
      id: 'lf-tangencies',
      partKey: 'tangencyLines',
      banglaName: 'Horizontal & Vertical Tangent Lines (n_x, n_y)',
      englishName: 'Horizontal & Vertical Tangent Lines (n_x, n_y)',
      whatItDoes:
        'Imaginary horizontal and vertical bounding lines used to count the top horizontal tangencies (n_x) and right vertical tangencies (n_y) of a stationary Lissajous figure.',
      howToUse:
        'Count how many peaks touch the top horizontal boundary (n_x) and how many lobes touch the right vertical boundary (n_y), then apply f_y / f_x = n_x / n_y.',
      commonMistakes:
        'Swapping n_x and n_y in the formula, which inverts the calculated frequency ratio.',
      beforeStarting:
        'Make sure the pattern is completely open and stationary so no two peaks overlap along the boundary.',
    },
    {
      id: 'lf-phase',
      partKey: 'phaseControl',
      banglaName: 'Graticule Calipers & Phase Control (y_intercept, y_max)',
      englishName: 'Graticule Calipers & Phase Control (y_intercept, y_max)',
      whatItDoes:
        'Measures the central vertical intercept y_intercept and vertical half-amplitude y_max of a centred 1:1 ellipse so phase difference follows from sin(φ) = y_intercept / y_max.',
      howToUse:
        'Lock the 1:1 stationary figure, read y_intercept where the trace crosses x = 0, read the peak height y_max from the horizontal axis, and compute arcsin(y_intercept / y_max).',
      commonMistakes:
        'Confusing full peak-to-peak height (2 y_max) with half-height (y_max) without doubling y_intercept consistently.',
      beforeStarting:
        'Confirm the ellipse is centred symmetrically about both central crosshairs of the CRO graticule.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the CRO and select X–Y mode',
      instruction:
        'Place the oscilloscope and function generators on a dry bench with power switches OFF. Set the CRO display switch to X–Y mode and connect shielded BNC cables to Channel X and Channel Y.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 2,
      title: 'Centre the beam spot and calibrate vertical amplitude y_max',
      instruction:
        'Switch ON the CRO and generators. With both inputs grounded briefly, centre the spot at the graticule origin (0, 0). Un-ground the inputs and adjust vertical gain to a clean known half-amplitude y_max (such as 4.0 divisions).',
      simulationNote: 'Switch ON power below and confirm the vertical half-amplitude y_max setting.',
      highlightPartKey: 'phaseControl',
    },
    {
      stepNumber: 3,
      title: 'Connect the unknown source to Channel Y',
      instruction:
        'Feed the unknown frequency source into Channel Y and the calibrated known generator (f_x) into Channel X so the CRT screen displays a moving Lissajous trace.',
      simulationNote: 'Keep Channel Y in Unknown Source mode to measure unknown f_y and φ.',
      highlightPartKey: 'genY',
    },
    {
      stepNumber: 4,
      title: 'Sweep known frequency f_x to lock a stationary pattern',
      instruction:
        'Turn the frequency dial of Generator X slowly until the rotating trace slows down and freezes into a crisp, stationary Lissajous figure (such as a 2:1 figure-8 or 3:1 pattern).',
      simulationNote: 'Adjust the f_x frequency slider or click Lock Nearest Stationary Figure.',
      highlightPartKey: 'genX',
    },
    {
      stepNumber: 5,
      title: 'Count horizontal tangencies n_x and vertical tangencies n_y',
      instruction:
        'Count the peaks touching the top horizontal tangent line (n_x) and the lobes touching the right vertical tangent line (n_y). Record f_x, n_x, n_y, figure shape, and compute f_y = f_x (n_x / n_y).',
      simulationNote: 'Read n_x and n_y from the tangent markers on the CRO screen and record the reading.',
      highlightPartKey: 'tangencyLines',
    },
    {
      stepNumber: 6,
      title: 'Lock the 1:1 ellipse and measure phase difference φ',
      instruction:
        'Tune known frequency f_x until a stationary 1:1 ellipse (n_x = 1, n_y = 1) forms. Keeping the phase dial at 0° reference, read y_intercept along x = 0 and y_max on the graticule, then compute sin(φ) = y_intercept / y_max.',
      simulationNote: 'Tune to the 1:1 ellipse in Unknown Source mode and record it to unlock φ.',
      highlightPartKey: 'phaseControl',
    },
    {
      stepNumber: 7,
      title: 'Repeat across multiple ratios and optional fixed-ratio sweep',
      instruction:
        'Record at least 3 distinct stationary ratios in Unknown Source mode (such as 2:1, 3:1, 3:2, and 1:1). Optionally switch to Two-Generator Ratio Mode at a fixed ratio (e.g., 2:1) across several f_x values to verify the linear f_y vs f_x graph.',
      simulationNote: 'Record additional stationary patterns and inspect both Live Graph tabs.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 8,
      title: 'Verify graph slope, calculate results, and switch OFF power',
      instruction:
        'Check the f_y versus f_x graph (slope = n_x / n_y for a fixed ratio), compute the mean unknown frequency f_y (Hz), phase difference φ (degrees), and percentage errors, then switch OFF all instruments.',
      simulationNote: 'Inspect the Calculation, Result, and Precautions sections below.',
      highlightPartKey: 'oscilloscope',
    },
  ],
};

export default lissajousFigureGuide;
