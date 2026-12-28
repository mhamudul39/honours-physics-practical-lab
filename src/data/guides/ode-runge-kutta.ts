import { ExperimentLearningGuide } from '../guideShared';

export const ODE_RUNGE_KUTTA_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'ode-engine',
      partKey: 'odeEngine',
      banglaName: '',
      englishName: 'ODE Equation & Initial-Value Register (dy/dx = f(x, y))',
      whatItDoes:
        'Defines the first-order differential equation dy/dx = f(x, y), starting coordinate (x₀, y₀), step size h, and integration endpoint x_f.',
      howToUse:
        'Select a physics ODE preset or enter a custom expression f(x, y) and keep the initial condition fixed during one complete step sweep.',
      commonMistakes:
        'Changing step size h or the equation midway through a run, which mixes incompatible trajectories.',
      beforeStarting: 'Confirm x_f > x₀ and verify the syntax of dy/dx = f(x, y) while power is OFF.',
    },
    {
      id: 'ode-rk4',
      partKey: 'rk4StageUnit',
      banglaName: '',
      englishName: '4-Stage Runge-Kutta Slope Engine (k₁, k₂, k₃, k₄)',
      whatItDoes:
        'Evaluates the four incremental slopes across [x_n, x_n + h] and computes their weighted average (k₁ + 2k₂ + 2k₃ + k₄)/6 alongside the single-slope Euler step h f(x_n, y_n).',
      howToUse:
        'Inspect how k₂ and k₃ capture the midpoint curvature that Euler’s single left-endpoint slope misses.',
      commonMistakes:
        'Forgetting the factor of 2 on k₂ and k₃ or dividing by 4 instead of 6 in the RK4 weighted average.',
      beforeStarting: 'Advance to step n ≥ 1 to view non-zero k₁, k₂, k₃, k₄ increments.',
    },
    {
      id: 'ode-monitor',
      partKey: 'trajectoryMonitor',
      banglaName: '',
      englishName: 'Multi-Curve Trajectory Monitor (Euler, RK4, Exact)',
      whatItDoes:
        'Plots the live marching curves of Euler y (sky blue dashed), RK4 y (emerald solid), and Exact y (amber dotted) side by side.',
      howToUse:
        'Watch how the Euler trace separates visibly from the exact curve as x increases while RK4 overlays the exact trajectory.',
      commonMistakes:
        'Judging accuracy only at x₀ where all three curves start identically at y₀.',
      beforeStarting: 'Ensure the monitor is idle in standby mode while the workbench is OFF.',
    },
    {
      id: 'ode-error',
      partKey: 'errorComparator',
      banglaName: '',
      englishName: 'Global Error Comparator (|y_num − y_exact|)',
      whatItDoes:
        'Quantifies the absolute and percentage deviation of both Euler and RK4 against the exact analytical solution at each x_n.',
      howToUse:
        'Compare the Euler and RK4 error bars across increasing x to verify O(h) versus O(h⁴) error scaling.',
      commonMistakes:
        'Comparing errors at different x values instead of at the same abscissa x_n.',
      beforeStarting: 'Record multiple steps up to x_f so cumulative error growth is clearly visible.',
    },
    {
      id: 'ode-pwr',
      partKey: 'workbenchPower',
      banglaName: '',
      englishName: 'ODE Integrator Workbench Power Switch',
      whatItDoes:
        'Energizes the Euler stepper, 4-stage RK4 slope calculator, and live trajectory readouts.',
      howToUse:
        'Switch ON after configuring dy/dx, (x₀, y₀), h, and x_f, and switch OFF after logging your trajectory.',
      commonMistakes:
        'Attempting to record steps before switching the ODE workbench ON.',
      beforeStarting: 'Verify the integrator starts OFF before reviewing your initial-value problem.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Configure ODE dy/dx = f(x, y) & Initial Condition with Power OFF',
      instruction:
        'Choose an ODE (such as dy/dx = y with y(0) = 1, h = 0.2, x_f = 2.0) and inspect the initial-value problem parameters while the workbench is OFF.',
      highlightPartKey: 'odeEngine',
    },
    {
      stepNumber: 2,
      title: 'Switch ODE Integrator Workbench ON',
      instruction:
        'Power ON the numerical solver workbench so the Euler stepper, RK4 slope engine, and trajectory monitor become active.',
      highlightPartKey: 'workbenchPower',
    },
    {
      stepNumber: 3,
      title: 'Record Initial Condition & First Integration Step (n = 0, 1)',
      instruction:
        'Log the starting state (x₀, y₀) or step n = 1, noting the Euler slope h f(x₀, y₀) and all four RK4 increments k₁, k₂, k₃, k₄.',
      highlightPartKey: 'rk4StageUnit',
    },
    {
      stepNumber: 4,
      title: 'March Step Index Forward Across [x₀, x_f]',
      instruction:
        'Advance step index n progressively toward x_f and record at least 3–6 distinct x coordinates (including intermediate points and final x_f) into the observation table.',
      highlightPartKey: 'trajectoryMonitor',
    },
    {
      stepNumber: 5,
      title: 'Compare Euler, RK4 & Exact Curves on the y vs x Graph',
      instruction:
        'Examine the live solution curves to observe Euler lagging systematically behind the exact analytical curve while RK4 tracks the exact curve seamlessly.',
      highlightPartKey: 'trajectoryMonitor',
    },
    {
      stepNumber: 6,
      title: 'Analyze Accumulated Error Growth vs x',
      instruction:
        'Inspect the absolute error plot |y_num − y_exact| versus x to confirm that Euler’s O(h) error accumulates rapidly while RK4’s O(h⁴) error stays near zero.',
      highlightPartKey: 'errorComparator',
    },
    {
      stepNumber: 7,
      title: 'Verify Step-by-Step Arithmetic for Euler & RK4',
      instruction:
        'Check the calculation panel confirming y_{n+1} = y_n + h f(x_n, y_n) and y_{n+1} = y_n + (k₁ + 2k₂ + 2k₃ + k₄)/6 from the actual recorded table values.',
      highlightPartKey: 'rk4StageUnit',
    },
    {
      stepNumber: 8,
      title: 'Evaluate Error Improvement Ratio & Switch Workbench OFF',
      instruction:
        'Review the Result section comparing Euler vs RK4 percentage errors and accuracy factor, then switch the workbench OFF.',
      highlightPartKey: 'workbenchPower',
    },
  ],
};

export default ODE_RUNGE_KUTTA_LEARNING_GUIDE;
