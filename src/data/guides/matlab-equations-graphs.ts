import type { ExperimentLearningGuide } from '../guideShared';

const matlabEquationsGraphsGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'matlab-cmd',
      partKey: 'commandWindow',
      banglaName: 'MATLAB Command Window (>>)',
      englishName: 'MATLAB Command Window (>>)',
      whatItDoes:
        'Interactive numerical shell where you type MATLAB expressions such as roots(p), x = A \\ b, linspace(), and plot() to execute algebraic and graphical tasks.',
      howToUse:
        'Enter commands after the >> prompt, terminate intermediate assignments with a semicolon (;) to suppress long vector printouts, and press Enter to evaluate.',
      commonMistakes:
        'Forgetting a zero coefficient for a missing power in p, entering b as a row vector instead of a column vector [5; 1], or using * instead of .* for array operations.',
      beforeStarting:
        'Confirm the laboratory workstation is powered ON and clear prior session variables with clear; clc.',
    },
    {
      id: 'matlab-workspace',
      partKey: 'workspacePanel',
      banglaName: 'Workspace & Precision Controller',
      englishName: 'Workspace & Precision Controller',
      whatItDoes:
        'Stores active variables (p, r, A, b, x, y1, y2) and controls numeric display precision (format short vs format long) across calculations.',
      howToUse:
        'Inspect variable dimensions (e.g., 3×3 matrix A, 3×1 column vector b) before running matrix division, and keep display precision consistent across recorded trials.',
      commonMistakes:
        'Leaving stale variables from an earlier script in the workspace or changing format precision mid-table.',
      beforeStarting:
        'Select format short or format long before recording your first task.',
    },
    {
      id: 'matlab-figure',
      partKey: 'figureWindow',
      banglaName: 'MATLAB Figure Window',
      englishName: 'MATLAB Figure Window',
      whatItDoes:
        'Renders 2D curves such as y_1 = sin(x) and y_2 = cos(x) over [0, 2π] with labelled axes, grid lines, title, legend, and verification markers.',
      howToUse:
        'Generate a dense x vector with linspace(x_min, x_max, N), call plot(x, y1, x, y2), enable grid on, and inspect known analytical coordinates like (π/2, 1).',
      commonMistakes:
        'Using too few sample points (producing jagged curves) or omitting units and legend labels on multi-curve graphs.',
      beforeStarting:
        'Verify x_max > x_min and check that the analytical test point lies inside the plotted interval.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Confirm workstation starts OFF and inspect MATLAB environment',
      instruction:
        'Verify the laboratory computer workstation is initially OFF, review the three numerical tasks (polynomial roots, linear system A \\ b, and 2D function plot), then switch workstation power ON.',
      highlightPartKey: 'commandWindow',
    },
    {
      stepNumber: 2,
      title: 'Set numeric precision format in the workspace',
      instruction:
        'Choose format short (4 decimal places) or format long (6 decimal places) at the start of the session and keep the same format across all recorded tasks.',
      highlightPartKey: 'workspacePanel',
    },
    {
      stepNumber: 3,
      title: 'Solve a polynomial equation using roots(p)',
      instruction:
        'Define the coefficient vector p in descending powers of x (for example p = [1 -5 6] for x² − 5x + 6 = 0), execute r = roots(p), and verify each root by checking polyval(p, r) ≈ 0.',
      highlightPartKey: 'commandWindow',
    },
    {
      stepNumber: 4,
      title: 'Solve a 2×2 or 3×3 linear system using A \\ b',
      instruction:
        'Enter the square coefficient matrix A and column vector b, execute x = A \\ b, and verify the result by multiplying A*x and checking that residual ‖Ax − b‖∞ is essentially zero.',
      highlightPartKey: 'workspacePanel',
    },
    {
      stepNumber: 5,
      title: 'Plot y_1 = sin(x) and y_2 = cos(x) over [0, 2π]',
      instruction:
        'Generate x = linspace(0, 2*pi, 121), plot both curves with xlabel, ylabel, title, legend, and grid on, and check the graph at known points such as sin(π/2) = 1.',
      highlightPartKey: 'figureWindow',
    },
    {
      stepNumber: 6,
      title: 'Record at least 3 distinct verified tasks and review results',
      instruction:
        'Record the command, output, independently checked value, and residual for at least 3 distinct tasks in the observation table, then switch the workstation OFF.',
      highlightPartKey: 'figureWindow',
    },
  ],
};

export default matlabEquationsGraphsGuide;
