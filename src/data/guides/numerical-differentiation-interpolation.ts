import { ExperimentLearningGuide } from '../guideShared';

export const NUM_DIFF_INTERP_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'nd-func',
      partKey: 'functionEngine',
      banglaName: '',
      englishName: 'Mathematical Function & Point Selector (f(x), x)',
      whatItDoes:
        'Defines the analytic test function f(x) (such as sin(x), exp(x), or a custom expression) and the target abscissa x where both the derivative and interpolated value are evaluated.',
      howToUse:
        'Keep f(x) and x fixed across a complete step-size run so every recorded error point corresponds to the same tangent slope.',
      commonMistakes:
        'Changing f(x) or x midway through a step-size sweep, which mixes unrelated derivative errors.',
      beforeStarting: 'Confirm the function syntax is valid and x lies inside the tabulated node interval.',
    },
    {
      id: 'nd-stencil',
      partKey: 'stencilUnit',
      banglaName: '',
      englishName: 'Finite-Difference Stencil Unit (Step Size h)',
      whatItDoes:
        'Evaluates f(x − h), f(x), and f(x + h) to compute both the Forward Difference [f(x+h)−f(x)]/h and Central Difference [f(x+h)−f(x−h)]/(2h).',
      howToUse:
        'Sweep h from coarse values (0.50, 0.25) down to fine values (0.05, 0.01, 0.005) to compare O(h) vs O(h²) convergence.',
      commonMistakes:
        'Testing only a single step size h, which hides the quadratic error decay of the central difference.',
      beforeStarting: 'Begin with a coarse step like h = 0.25 or 0.50 so secant vs tangent separation is visible.',
    },
    {
      id: 'nd-nodes',
      partKey: 'lagrangeTable',
      banglaName: '',
      englishName: 'Tabulated Data Points Register (x_i, y_i)',
      whatItDoes:
        'Stores the discrete (x_i, y_i) coordinate pairs used to construct Lagrange basis polynomials L_i(x) and the interpolating polynomial P_n(x).',
      howToUse:
        'Inspect or edit node values (x_i, y_i) ensuring all x_i are distinct and bracket the evaluation point x.',
      commonMistakes:
        'Entering two identical x_i values or extrapolating x outside [x_min, x_max].',
      beforeStarting: 'Verify the tabulated nodes span cleanly across your chosen point x.',
    },
    {
      id: 'nd-plot',
      partKey: 'curveMonitor',
      banglaName: '',
      englishName: 'Dual Numerical Plotter (Error vs h & Lagrange Curve)',
      whatItDoes:
        'Displays both the live Lagrange polynomial P_n(x) passing through every data node and the truncation error curves of Forward and Central differences against step size h.',
      howToUse:
        'Compare the steepness of the Central error curve against the linear Forward error curve as h decreases.',
      commonMistakes:
        'Confusing the value of P_n(x) with the derivative f′(x).',
      beforeStarting: 'Confirm the monitor is idle while the Computation Workbench is OFF.',
    },
    {
      id: 'nd-pwr',
      partKey: 'workbenchPower',
      banglaName: '',
      englishName: 'Computation Workbench Power Switch',
      whatItDoes:
        'Energizes the numerical evaluation engine so finite-difference stencils and Lagrange basis polynomials compute live outputs.',
      howToUse:
        'Switch ON after setting up f(x), x, and data points, and switch OFF once readings are complete.',
      commonMistakes:
        'Attempting to record numerical readings while the Computation Workbench is OFF.',
      beforeStarting: 'Confirm the workbench starts OFF before verifying your parameters.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Select Test Function f(x) & Evaluation Point x with Workbench OFF',
      instruction:
        'Choose a smooth test function such as f(x) = sin(x), exp(x), or x³ − 2x² + 3x + 1 and set the evaluation point x (e.g., x = 0.75) while the workbench is OFF.',
      highlightPartKey: 'functionEngine',
    },
    {
      stepNumber: 2,
      title: 'Verify Tabulated Data Points (x_i, y_i)',
      instruction:
        'Check that the data table contains distinct nodes (x₀, y₀) … (x₄, y₄) bracketing your chosen point x for Lagrange polynomial construction.',
      highlightPartKey: 'lagrangeTable',
    },
    {
      stepNumber: 3,
      title: 'Switch Computation Workbench ON',
      instruction:
        'Energize the numerical evaluator to compute f(x − h), f(x), f(x + h), the finite-difference derivatives, and the Lagrange polynomial P_n(x).',
      highlightPartKey: 'workbenchPower',
    },
    {
      stepNumber: 4,
      title: 'Evaluate Initial Coarse Step Size h',
      instruction:
        'Set a coarse step such as h = 0.50 or h = 0.25, inspect the forward and central secant chords on the stencil monitor, and record the first row.',
      highlightPartKey: 'stencilUnit',
    },
    {
      stepNumber: 5,
      title: 'Reduce Step Size h Progressively',
      instruction:
        'Keeping f(x) and x fixed, step h down across at least 3–5 distinct values (e.g., 0.25, 0.10, 0.05, 0.01, 0.005) and record each result.',
      highlightPartKey: 'stencilUnit',
    },
    {
      stepNumber: 6,
      title: 'Compare Forward O(h) & Central O(h²) Error Curves',
      instruction:
        'Examine the Error vs h graph to verify that Central Difference error drops fourfold whenever h is halved, whereas Forward Difference error drops only twofold.',
      highlightPartKey: 'curveMonitor',
    },
    {
      stepNumber: 7,
      title: 'Inspect Lagrange Curve Through Tabulated Nodes',
      instruction:
        'Confirm on the interpolation graph that P_n(x) passes exactly through every node (x_i, y_i) and closely matches f(x) at the evaluation point x.',
      highlightPartKey: 'lagrangeTable',
    },
    {
      stepNumber: 8,
      title: 'Verify Calculation, Percentage Error & Switch Workbench OFF',
      instruction:
        'Review the step-by-step finite-difference and Lagrange calculation, record the final derivative error and interpolation accuracy in Result, then switch the workbench OFF.',
      highlightPartKey: 'workbenchPower',
    },
  ],
};

export default NUM_DIFF_INTERP_LEARNING_GUIDE;
