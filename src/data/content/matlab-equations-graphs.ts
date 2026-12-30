import type { LabReportContent, VivaItem } from '../sharedTexts';

export const MATLAB_EQ_TEXTS = {
  pageTitle: 'MATLAB: Equations and Graphs',
  objective:
    'To solve polynomial equations using roots(), solve 2×2 and 3×3 systems of linear equations using the matrix backslash operator (x = A \\ b), and plot 2D mathematical functions with labelled axes, title, grid, and legend in MATLAB, verifying every numerical output against independent analytical checks.',
  formulaSummary:
    'Roots: p(r) = 0 via roots(p)  |  Linear System: x = A \\ b with ‖Ax − b‖∞ ≈ 0  |  Plot: y_1 = sin(x), y_2 = cos(x) over [0, 2π]',
} as const;

export const MATLAB_EQ_PRECAUTIONS: string[] = [
  'Enter polynomial coefficient vectors strictly in descending powers of x, including explicit zeros for any missing intermediate powers.',
  'Before applying the backslash operator x = A \\ b, check that coefficient matrix A is square and non-singular (det(A) ≠ 0) and that b is a column vector.',
  'Use element-wise operators (.*, ./, .^) rather than matrix operators (*, /, ^) when evaluating functions over vector arrays x = linspace(a, b, N).',
  'Choose a sufficiently fine grid in linspace(a, b, N) (at least 100 points over [0, 2π]) so plotted trigonometric curves appear smooth and accurate.',
  'Always add xlabel(), ylabel() with physical units, title(), grid on, and legend() to every MATLAB figure before exporting or printing.',
  'Verify every numerical output independently by substituting roots into polyval(p, r), computing norm(A*x - b, inf), and checking known analytical points such as sin(π/2) = 1.',
];

export const MATLAB_EQ_REPORT: LabReportContent = {
  objective: MATLAB_EQ_TEXTS.objective,
  theory: [
    'MATLAB represents an n-th degree polynomial a_n x^n + ... + a_1 x + a_0 as a row vector p = [a_n ... a_1 a_0]. The built-in command roots(p) computes the eigenvalues of the companion matrix to return all real and complex roots, which can be verified immediately by evaluating the residual |p(r)| = |polyval(p, r)|.',
    'A system of linear equations Ax = b is solved numerically in MATLAB via the matrix left-division (backslash) operator x = A \\ b, which uses LU factorization with partial pivoting rather than explicitly inverting A. Accuracy is verified by evaluating the infinity-norm residual ‖Ax − b‖∞.',
    '2D scientific plotting uses a uniformly spaced domain vector x = linspace(x_min, x_max, N), element-wise function evaluation, and plot(x, y_1, x, y_2) combined with xlabel, ylabel, title, legend, and grid on. Plot accuracy is verified against exact analytical values at key points such as x = π/2.',
  ],
  formula:
    'p(r) = Σ a_k r^k = 0  |  Ax = b ⇒ x = A \\ b, residual = ‖Ax − b‖∞  |  Grid Error (%) = (|y_grid − y_exact| / |y_exact|) × 100%',
  apparatus: [
    'Laboratory Computer Workstation running MATLAB (Command Window, Workspace Browser, and Figure Window)',
    'Reference polynomial equations, 2×2 and 3×3 linear systems, and trigonometric/damped test functions',
    'Scientific calculator for independent back-substitution and analytical point verification',
  ],
  procedure: [
    'Switch ON the laboratory computer workstation and launch MATLAB. Confirm the Command Window prompt (>>) is ready and clear any old variables with clear; clc.',
    'Select the numeric display precision (format short for 4 decimal places or format long for higher precision) and keep it consistent across all recorded tasks.',
    'Task 1 (Polynomial Roots): Define the coefficient vector p in descending powers of x (e.g., p = [1 -5 6] for x² − 5x + 6 = 0), run r = roots(p), and check accuracy with polyval(p, r).',
    'Task 2 (Linear System): Define the coefficient matrix A (rows separated by semicolons) and column vector b, execute x = A \\ b, and verify the solution by computing A*x and residual norm(A*x - b, inf).',
    'Task 3 (2D Function Plot): Create a fine domain vector x = linspace(0, 2*pi, 121), evaluate y1 = sin(x) and y2 = cos(x), and plot both curves on one figure with xlabel, ylabel, title, legend, and grid on.',
    'Verify plotted values against exact analytical values (e.g., sin(π/2) = 1.0000 and cos(π/2) = 0.0000) and record the command, output, checked value, and residual for at least 3 distinct tasks.',
    'Save the verified session table and figure, then close MATLAB and switch the workstation power OFF.',
  ],
  discussion: [
    'Back-substitution into polyval(p, r) and direct matrix multiplication A*x confirmed machine-precision accuracy (residuals ≈ 0) for both polynomial root finding and Gaussian-elimination backslash solutions.',
    'Plotting multiple functions with linspace over [0, 2π] and adding explicit axis labels, units, title, grid, and legend produced clear scientific figures whose values matched analytical reference points within tiny grid-discretization tolerance.',
  ],
  precautions: MATLAB_EQ_PRECAUTIONS,
};

export const MATLAB_EQ_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'How does MATLAB represent a polynomial such as x³ − 5x + 6 = 0 in vector form?',
    answer:
      'As a row vector of coefficients in descending order of powers, inserting 0 for any missing term: p = [1 0 -5 6]. Omitting the 0 would represent x² − 5x + 6 instead.',
  },
  {
    id: 2,
    question: 'Why is x = A \\ b preferred over x = inv(A) * b for solving linear equations in MATLAB?',
    answer:
      'The backslash operator uses Gaussian elimination (LU factorization with partial pivoting), which is faster, requires fewer floating-point operations, and has significantly smaller round-off error than explicitly computing the matrix inverse inv(A).',
  },
  {
    id: 3,
    question: 'What does a residual norm ‖Ax − b‖∞ near zero prove about a numerical solution?',
    answer:
      'It verifies by direct substitution that every linear equation in the system is simultaneously satisfied to within floating-point precision.',
  },
  {
    id: 4,
    question: 'What is the difference between * and .* (or ^ and .^) in MATLAB?',
    answer:
      'The operators * and ^ perform matrix multiplication and matrix powers, whereas .* and .^ perform element-by-element operations on arrays of the same size—essential when plotting functions over a vector x.',
  },
  {
    id: 5,
    question: 'What does the command linspace(0, 2*pi, 121) create?',
    answer:
      'It generates a row vector of 121 linearly spaced values starting at 0 and ending at 2π, with uniform spacing Δx = 2π / 120.',
  },
  {
    id: 6,
    question: 'What happens in MATLAB if you run A \\ b when matrix A is singular (det(A) = 0)?',
    answer:
      'MATLAB issues a warning that the matrix is singular to working precision because no unique inverse or solution exists (the system has either no solution or infinitely many solutions).',
  },
  {
    id: 7,
    question: 'How do you check the accuracy of polynomial roots returned by roots(p)?',
    answer:
      'Substitute the returned root vector r back into the polynomial using polyval(p, r) and verify that every entry is zero (or at machine epsilon ~10⁻¹⁵).',
  },
  {
    id: 8,
    question: 'Which MATLAB commands are required to make a scientific graph publication-ready?',
    answer:
      'Use xlabel() and ylabel() with units, title() to describe the plot, legend() to distinguish multiple curves, and grid on to make values easy to read off the axes.',
  },
];
