import { LabReportContent, VivaItem } from '../sharedTexts';

export const LISSAJOUS_TEXTS = {
  title: 'Lissajous Figures',
  subtitle: 'Frequency Ratio and Phase Difference Using an Oscilloscope in X–Y Mode',
  formulaBanner: 'f_y / f_x = n_x / n_y   |   1:1 Ellipse: sin(φ) = y_intercept / y_max',
  tableHeading: 'Observation Table — Lissajous Figures (X–Y Mode)',
  objective:
    'Determine an unknown oscillation frequency and phase difference by forming stationary Lissajous figures on a cathode-ray oscilloscope (CRO) in X–Y mode using two sine-wave generators.',
  precautions: [
    'Switch the oscilloscope strictly to X–Y mode so the internal time-base sweep is disabled and Channel X drives the horizontal plates directly.',
    'Set both Channel X and Channel Y vertical/horizontal gain controls to produce equal, well-centred amplitudes so the figure fills most of the graticule cleanly.',
    'Centre the electron beam spot accurately at the graticule origin (0, 0) with both inputs grounded before applying the sinusoidal signals.',
    'Adjust the known frequency generator f_x slowly until the Lissajous pattern becomes completely stationary before counting tangencies.',
    'Draw imaginary horizontal and vertical tangent lines touching the outermost edges of the pattern and count n_x (horizontal touches) and n_y (vertical touches) carefully without double-counting closed loops.',
    'For phase difference φ at 1:1 ratio, measure both y_intercept and y_max along the central vertical graticule axis without parallax error.',
    'Use simple low-order stationary patterns (1:1, 2:1, 3:1, 3:2, 1:2) rather than overly dense high-order loops that are difficult to count reliably.',
    'Switch off the oscilloscope and function generators after completing the readings.',
  ],
  vivaHeading: 'Viva Voce Questions — Lissajous Figures',
};

export const LISSAJOUS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is a Lissajous figure?',
    answer:
      'A Lissajous figure is the two-dimensional closed or open curve traced by a point executing two mutually perpendicular simple harmonic oscillations simultaneously, such as two sinusoidal voltages applied to the X and Y deflection plates of an oscilloscope.',
  },
  {
    id: 2,
    question: 'Why must the oscilloscope be operated in X–Y mode instead of normal Y–t mode?',
    answer:
      'In normal Y–t mode the horizontal plates are driven by an internal sawtooth time-base sweep. Switching to X–Y mode disconnects the time-base and applies the known signal directly to the X-plates while the unknown signal drives the Y-plates, tracing y versus x.',
  },
  {
    id: 3,
    question: 'How is the frequency ratio f_y / f_x found from tangencies of a stationary Lissajous pattern?',
    answer:
      'Count the number of points n_x where the pattern touches a horizontal tangent line (top or bottom edge) and the number of points n_y where it touches a vertical tangent line (left or right edge). The frequency ratio satisfies f_y / f_x = n_x / n_y.',
  },
  {
    id: 4,
    question: 'Why does a Lissajous pattern appear to rotate slowly when f_x is slightly off the exact ratio?',
    answer:
      'A tiny frequency mismatch Δf acts as a continuously changing phase difference Δφ(t) = 2π Δf t. Because the shape of a Lissajous pattern depends on relative phase, this steady phase drift causes the figure to rotate smoothly until exact frequency lock is achieved.',
  },
  {
    id: 5,
    question: 'How do you determine the phase difference φ between two signals of the same frequency (1:1 ratio)?',
    answer:
      'Centre the 1:1 ellipse on the oscilloscope axes, read the vertical y-intercept where the curve crosses the y-axis (x = 0) and the maximum vertical half-height y_max, and calculate sin(φ) = y_intercept / y_max, so φ = arcsin(y_intercept / y_max).',
  },
  {
    id: 6,
    question: 'What shapes appear for a 1:1 frequency ratio when the phase difference φ is 0°, 45°, and 90° (equal amplitudes)?',
    answer:
      'At φ = 0° the trace collapses into an inclined straight line; at φ = 45° it forms a tilted ellipse; and at φ = 90° (with equal X and Y amplitudes) it opens into a symmetric circle.',
  },
  {
    id: 7,
    question: 'Why is the straight-line slope of an f_y versus f_x graph for a fixed Lissajous pattern equal to n_x / n_y?',
    answer:
      'Because f_y = (n_x / n_y) f_x, keeping the stationary pattern ratio n_x : n_y constant while varying f_x produces a linear relation passing through the origin whose slope Δf_y / Δf_x equals the exact tangency ratio n_x / n_y.',
  },
  {
    id: 8,
    question: 'Does the 1:1 ellipse method directly tell whether signal Y leads or lags signal X?',
    answer:
      'From a static ellipse alone, sin(φ) = y_intercept / y_max gives the acute angle magnitude φ (and distinguishes 0°–90° from 90°–180° by the tilt direction), but determining lead versus lag requires observing the clockwise or counterclockwise sense of beam traversal or shifting a known phase control.',
  },
];

export const LISSAJOUS_REPORT: LabReportContent = {
  objective: LISSAJOUS_TEXTS.objective,
  formula: LISSAJOUS_TEXTS.formulaBanner,
  apparatus: [
    'Dual-trace Cathode Ray Oscilloscope (CRO) with X–Y mode and calibrated 8×8 graticule',
    'Calibrated Sine-Wave Function Generator X (known variable frequency f_x)',
    'Second Sine-Wave Function Generator / Sealed Unknown Frequency & Phase Source (Channel Y)',
    'BNC-to-BNC coaxial shielded test leads',
  ],
  theory: [
    'When two sinusoidal voltages x(t) = A sin(2π f_x t) and y(t) = B sin(2π f_y t + φ) are applied simultaneously to the X and Y deflection plates of an oscilloscope in X–Y mode, the electron beam traces a Lissajous figure.',
    'A stationary closed pattern forms whenever f_y / f_x equals a simple rational ratio n_x / n_y. Counting horizontal tangencies n_x (touches along the top horizontal tangent) and vertical tangencies n_y (touches along the right vertical tangent) gives f_y / f_x = n_x / n_y.',
    'For the special 1:1 ratio (f_x = f_y), x = 0 occurs when 2π f_x t = 0 or π, giving |y_intercept| = B |sin φ| while y_max = B. Therefore sin(φ) = y_intercept / y_max and φ = arcsin(y_intercept / y_max).',
    'Holding a fixed ratio n_x : n_y across multiple frequencies yields f_y = (n_x / n_y) f_x, so plotting f_y against f_x gives a straight line through the origin with slope equal to the ratio n_x / n_y.',
  ],
  procedure: [
    'Switch the oscilloscope to X–Y mode, ground both inputs, and use the X-POS and Y-POS controls to centre the beam spot precisely at the graticule origin (0, 0).',
    'Connect the calibrated known Function Generator (f_x) to Channel X and the Unknown Frequency Source (or second generator) to Channel Y using shielded coaxial cables.',
    'Switch ON the CRO and generators and adjust the X and Y gain knobs so the pattern displays equal, symmetric amplitudes (e.g., y_max = 4.0 graticule divisions).',
    'Slowly vary known frequency f_x until a crisp, completely stationary Lissajous figure forms (such as 2:1 figure-8, 3:1 three-lobe, or 3:2 pattern).',
    'Count the horizontal tangencies n_x (peaks touching the top horizontal tangent) and vertical tangencies n_y (lobes touching the right vertical tangent), note the figure shape, and calculate f_y = f_x (n_x / n_y).',
    'Tune known frequency f_x to obtain the stationary 1:1 ellipse (n_x = 1, n_y = 1). Read y_intercept along the central vertical axis and the maximum vertical half-height y_max, then calculate φ = arcsin(y_intercept / y_max).',
    'Optionally switch Channel Y to the calibrated second generator at a fixed ratio (e.g., 2:1) and record f_y across several f_x values to plot f_y versus f_x and verify that slope = n_x / n_y.',
    'Compute the mean unknown frequency f_y, phase difference φ, and percentage errors, then switch OFF the CRO and generators.',
  ],
  precautions: LISSAJOUS_TEXTS.precautions,
  discussion: [
    'Multiple low-order stationary patterns (1:1, 2:1, 3:1, 3:2) give mutually consistent values for the unknown frequency f_y via f_y = f_x (n_x / n_y).',
    'Small experimental uncertainties arise from graticule reading parallax when locating y_intercept and y_max on the 1:1 ellipse, finite trace thickness on the CRT screen, and slight frequency drift in the oscillators.',
  ],
};
