import { LabReportContent, VivaItem } from '../sharedTexts';

export const ODE_RK_TEXTS = {
  objective:
    'To solve a first-order ordinary differential equation dy/dx = f(x, y) with given initial condition y(x₀) = y₀ by Euler’s method and the Classical 4th-Order Runge-Kutta (RK4) method, and to compare their numerical accuracy against the exact analytical solution.',
  formulaBanner:
    'Euler: y_{n+1} = y_n + h f(x_n, y_n)  ·  RK4: y_{n+1} = y_n + (k₁ + 2k₂ + 2k₃ + k₄)/6  [k₁ = h f(x_n, y_n), k₂ = h f(x_n+h/2, y_n+k₁/2), k₃ = h f(x_n+h/2, y_n+k₂/2), k₄ = h f(x_n+h, y_n+k₃)]',
};

export const ODE_RK_PRECAUTIONS: string[] = [
  'Verify the ODE expression dy/dx = f(x, y), initial condition (x₀, y₀), step size h, and final x_f before powering ON the integrator.',
  'Keep the differential equation, initial value, and step size h fixed during a single integration trajectory so all recorded steps lie on the same numerical curve.',
  'Choose a step size h small enough to preserve numerical stability (for example h = 0.2 or 0.1 for exponential or decay equations); overly large h can make Euler’s method diverge or oscillate.',
  'Compute all four RK4 increments k₁, k₂, k₃, and k₄ sequentially in exact order because each intermediate slope depends on the preceding increment.',
  'Record at least 3–5 distinct steps spanning from x₀ toward x_f to clearly visualize how Euler’s O(h) global error accumulates compared to RK4’s O(h⁴) accuracy.',
];

export const ODE_RK_REPORT: LabReportContent = {
  objective: ODE_RK_TEXTS.objective,
  theory: [
    'Many physical laws—radioactive decay, RC circuit charging, Newton’s law of cooling, and population or damped growth—take the form of a first-order initial-value problem dy/dx = f(x, y) with y(x₀) = y₀. Stepping along x_n = x₀ + n h advances the numerical solution across [x₀, x_f].',
    'Euler’s method approximates the curve over each interval [x_n, x_{n+1}] by its tangent slope at the left endpoint alone: y_{n+1} = y_n + h f(x_n, y_n). Because it truncates the Taylor expansion after the linear term, its local truncation error is O(h²) and its global accumulated error is O(h).',
    'The Classical 4th-Order Runge-Kutta (RK4) method samples the slope field four times per step—at the start (k₁), twice at the midpoint (k₂, k₃), and at the endpoint (k₄)—and forms the Simpson-like weighted average y_{n+1} = y_n + (k₁ + 2k₂ + 2k₃ + k₄)/6. This matches the Taylor expansion through O(h⁴), giving global error O(h⁴) and orders-of-magnitude higher accuracy at the same step size h.',
  ],
  formula:
    'Euler: y_{n+1} = y_n + h f(x_n, y_n)   |   RK4: y_{n+1} = y_n + (k₁ + 2k₂ + 2k₃ + k₄)/6',
  apparatus: [
    'Numerical ODE Integration Workbench (IEEE-754 double-precision solver)',
    'Differential Equation & Initial-Value Register (dy/dx = f(x, y), x₀, y₀, h, x_f)',
    '4-Stage Runge-Kutta Slope Synthesizer (k₁, k₂, k₃, k₄) & Euler Stepper',
    'Multi-Curve Trajectory Plotter (Euler y, RK4 y, and Exact y vs x)',
    'Global Error Comparator (|y_Euler − y_exact| vs |y_RK4 − y_exact|)',
  ],
  procedure: [
    'With the ODE Workbench OFF, select a test differential equation dy/dx = f(x, y) (such as dy/dx = y or dy/dx = −0.8y) and verify initial condition (x₀, y₀), step size h, and final x_f.',
    'Switch the ODE Integrator Workbench ON to activate the Euler stepper and 4-stage RK4 slope unit.',
    'Record the initial point (x₀, y₀) or step n = 1, inspecting k₁, k₂, k₃, k₄ and comparing the first Euler and RK4 updates.',
    'March step index n forward across [x₀, x_f] and record at least 3–6 distinct x points (including the final point x_f) into the observation table.',
    'Examine the y vs x solution graph to observe Euler drifting away from the exact curve while RK4 stays virtually indistinguishable from exact.',
    'Review the step-by-step calculation and Result section to quantify the Euler vs RK4 percentage errors and accuracy improvement factor.',
  ],
  discussion: [
    'At identical step size h = 0.2 on dy/dx = y over [0, 2], Euler’s first-order O(h) error grows to over 15%, whereas 4th-order RK4 achieves O(h⁴) accuracy with less than 0.002% error—over 10,000× closer to the exact analytical curve.',
    'Halving step size h cuts Euler’s global error only in half, whereas halving h cuts RK4’s global error by a factor of 2⁴ = 16.',
  ],
  precautions: ODE_RK_PRECAUTIONS,
};

export const ODE_RK_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does Euler’s method drift away from the exact curve on convex or concave solutions?',
    answer:
      'Euler’s method assumes the slope remains constant at its initial value f(x_n, y_n) across the entire step h, ignoring curvature (f″ and higher derivatives), which systematically underestimates upward-curving solutions and overestimates downward-curving ones.',
  },
  {
    id: 2,
    question: 'What are the global error orders of Euler’s method and Classical 4th-Order Runge-Kutta (RK4)?',
    answer:
      'Euler’s method has global truncation error of order O(h) (local error O(h²)), whereas RK4 has global truncation error of order O(h⁴) (local error O(h⁵)).',
  },
  {
    id: 3,
    question: 'Why do k₂ and k₃ receive weight 2 while k₁ and k₄ receive weight 1 in RK4?',
    answer:
      'The weights (1/6, 2/6, 2/6, 1/6) mirror Simpson’s 1/3 integration rule across [x_n, x_n + h], cancelling error terms up through O(h⁴) when integrating f(x, y) over the step.',
  },
  {
    id: 4,
    question: 'By what factor does RK4 global error decrease when step size h is halved?',
    answer:
      'Because RK4 global error scales as O(h⁴), halving h reduces the global error by approximately 2⁴ = 16 times (compared to only 2 times for Euler’s method).',
  },
  {
    id: 5,
    question: 'How many evaluations of f(x, y) does RK4 require per step compared to Euler’s method?',
    answer:
      'RK4 requires 4 function evaluations per step (for k₁, k₂, k₃, and k₄), compared to 1 evaluation for Euler, yet achieves vastly higher accuracy at far lower total computational cost.',
  },
  {
    id: 6,
    question: 'Does RK4 require computing analytic partial derivatives ∂f/∂x or ∂f/∂y?',
    answer:
      'No. A major practical advantage of Runge-Kutta methods over direct Taylor-series methods is that they achieve 4th-order accuracy using only evaluations of f(x, y) itself.',
  },
  {
    id: 7,
    question: 'What happens if step size h is too large for a decaying ODE such as dy/dx = −λy?',
    answer:
      'For Euler’s method, stability requires |1 − λh| < 1 (i.e., h < 2/λ); exceeding this stability limit causes unphysical growing oscillations instead of smooth exponential decay.',
  },
  {
    id: 8,
    question: 'When is a single-step method like RK4 preferred over a multi-step predictor-corrector method?',
    answer:
      'RK4 is self-starting (requiring only the single initial condition y(x₀) = y₀) and makes it easy to change step size h at any step, making it ideal both standalone and for generating starting values for multi-step methods.',
  },
];
