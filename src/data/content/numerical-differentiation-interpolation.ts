import { LabReportContent, VivaItem } from '../sharedTexts';

export const NUM_DIFF_TEXTS = {
  objective:
    'To compute the first derivative f′(x) of a function using Forward and Central finite-difference approximations across decreasing step sizes h, and to estimate intermediate function values P_n(x) from tabulated data points (x_i, y_i) using Lagrange polynomial interpolation.',
  formulaBanner:
    'Forward: D_f = [f(x+h) − f(x)] / h  ·  Central: D_c = [f(x+h) − f(x−h)] / (2h)  ·  Lagrange: P_n(x) = Σ y_i · Π_{j≠i} (x − x_j)/(x_i − x_j)',
};

export const NUM_DIFF_PRECAUTIONS: string[] = [
  'Keep the target function f(x) and evaluation point x fixed throughout one step-size sweep so the truncation error versus h comparison stays consistent.',
  'Ensure all tabulated interpolation abscissas x_i are strictly distinct; duplicate x_i values cause division by zero in Lagrange basis denominators (x_i − x_j).',
  'Evaluate Lagrange interpolation strictly inside the tabulated interval [x_min, x_max] to avoid wild polynomial oscillations (Runge phenomenon) caused by extrapolation.',
  'Record at least 3–5 progressively smaller step sizes h (such as 0.25, 0.10, 0.05, 0.01) to clearly observe O(h) versus O(h²) convergence.',
  'Maintain sufficient decimal precision (6 decimal places) when computing f(x + h) − f(x − h) so subtractive cancellation does not distort small-h derivatives.',
];

export const NUM_DIFF_REPORT: LabReportContent = {
  objective: NUM_DIFF_TEXTS.objective,
  theory: [
    'By Taylor series expansion around a point x, f(x + h) = f(x) + h f′(x) + (h²/2) f″(x) + (h³/6) f‴(x) + …. Rearranging gives the Forward Finite-Difference formula D_f(h) = [f(x + h) − f(x)] / h, whose leading truncation error is proportional to h, i.e., O(h).',
    'Subtracting the backward expansion f(x − h) = f(x) − h f′(x) + (h²/2) f″(x) − (h³/6) f‴(x) + … from f(x + h) cancels the even h² term completely, yielding the Central Finite-Difference formula D_c(h) = [f(x + h) − f(x − h)] / (2h) with significantly smaller second-order truncation error O(h²).',
    'When a function is known only at discrete tabulated nodes (x₀, y₀), (x₁, y₁), …, (x_n, y_n), the unique degree-n Lagrange interpolating polynomial passing exactly through all nodes is P_n(x) = Σ_{i=0}^n y_i L_i(x), where each basis polynomial L_i(x) = Π_{j≠i} (x − x_j)/(x_i − x_j) equals 1 at x = x_i and 0 at all other nodes x_j.',
  ],
  formula:
    'D_f(h) = [f(x+h) − f(x)] / h   |   D_c(h) = [f(x+h) − f(x−h)] / (2h)   |   P_n(x) = Σ y_i Π_{j≠i} (x − x_j)/(x_i − x_j)',
  apparatus: [
    'Numerical Computation Workbench / Scientific Computing Terminal (double-precision IEEE-754 arithmetic)',
    'Function Evaluation Engine supporting trigonometric, exponential, and polynomial expressions',
    'Finite-Difference Stencil Module (Forward & Central difference evaluators)',
    'Tabulated Data Register (x_i, y_i) & Lagrange Basis Polynomial Synthesizer',
    'Dual Graphical Plotter (Error vs Step Size h & Lagrange Curve P_n(x) through Data Nodes)',
  ],
  procedure: [
    'With the Computation Workbench OFF, choose the test function f(x) (e.g., sin(x) or x³ − 2x² + 3x + 1), set the evaluation point x (e.g., x = 0.75), and verify the tabulated data nodes (x_i, y_i).',
    'Switch the Computation Workbench ON to energize the finite-difference stencil and Lagrange interpolation engine.',
    'Start with a coarse step size h (such as h = 0.50 or 0.25) and record f(x), f(x + h), f(x − h), forward difference D_f, central difference D_c, and Lagrange estimate P_n(x).',
    'Progressively halve or reduce step size h across at least 3–5 distinct values (e.g., 0.25, 0.10, 0.05, 0.01) while keeping f(x) and x fixed.',
    'Plot the truncation error |D(h) − f′(x)| against h to verify that Central Difference converges quadratically O(h²) much faster than Forward Difference O(h).',
    'Inspect the Lagrange curve passing through all tabulated points (x_i, y_i) and evaluate the derivative percentage error and interpolation accuracy in the Result section.',
  ],
  discussion: [
    'Halving step size h reduces the Forward Difference error by roughly a factor of 2 (O(h)), whereas the Central Difference error drops by approximately a factor of 4 (O(h²)), confirming theoretical Taylor truncation predictions.',
    'The Lagrange polynomial passes identically through every tabulated point (x_i, y_i) and reproduces degree-≤n polynomials to machine precision while interpolating smooth transcendental functions like sin(x) within a tiny residual.',
  ],
  precautions: NUM_DIFF_PRECAUTIONS,
};

export const NUM_DIFF_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why is the central difference formula more accurate than the forward difference formula for the same step size h?',
    answer:
      'In the central difference [f(x + h) − f(x − h)]/(2h), the second-order Taylor term (h²/2)f″(x) cancels out identically, leaving a truncation error of order O(h²) compared to O(h) for the forward difference.',
  },
  {
    id: 2,
    question: 'What happens if step size h is made arbitrarily tiny (for example, h = 10⁻¹⁴) on a digital computer?',
    answer:
      'Floating-point round-off error and subtractive cancellation in f(x + h) − f(x − h) dominate over truncation error, causing the total numerical derivative error to grow as ε_mach / h.',
  },
  {
    id: 3,
    question: 'What is the fundamental property of each Lagrange basis polynomial L_i(x)?',
    answer:
      'Each Lagrange basis polynomial satisfies the Kronecker delta property: L_i(x_i) = 1 at its own node and L_i(x_j) = 0 at every other tabulated node x_j (j ≠ i), guaranteeing P_n(x_i) = y_i.',
  },
  {
    id: 4,
    question: 'Does Lagrange interpolation require the tabulated x_i points to be equally spaced?',
    answer:
      'No. Unlike Newton forward/backward difference formulas, Lagrange interpolation works directly on arbitrarily spaced (non-uniform) distinct nodes x₀, x₁, …, x_n.',
  },
  {
    id: 5,
    question: 'What is the maximum degree of the Lagrange interpolating polynomial constructed from N data points?',
    answer:
      'N distinct data points uniquely determine an interpolating polynomial of degree at most N − 1 (for example, 5 data points yield a polynomial of degree at most 4).',
  },
  {
    id: 6,
    question: 'What is the Runge phenomenon in high-degree polynomial interpolation?',
    answer:
      'Using a very high-degree polynomial over equally spaced nodes can produce large spurious oscillations near the endpoints of the interval, reducing accuracy even as more nodes are added.',
  },
  {
    id: 7,
    question: 'If you interpolate a cubic polynomial f(x) = x³ − 2x² + 3x + 1 using 5 exact nodes, what should the interpolation error be?',
    answer:
      'Zero (within floating-point round-off), because the Lagrange remainder term is proportional to the (n + 1)-th derivative f^(5)(ξ), which is identically zero for any cubic polynomial.',
  },
  {
    id: 8,
    question: 'Why should Lagrange interpolation generally not be used for extrapolation far outside [x_min, x_max]?',
    answer:
      'The product factor Π(x − x_j) in the error term grows rapidly outside the node interval, amplifying small truncation or measurement errors dramatically.',
  },
];
