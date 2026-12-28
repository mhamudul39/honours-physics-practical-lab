import type { ExperimentLearningGuide } from '../guideShared';

export const CURVE_FITTING_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'cf-data-register',
      partKey: 'dataRegister',
      banglaName: '',
      englishName: 'Experimental (x, y) Data Register',
      whatItDoes:
        'Holds the measured independent-variable values xᵢ and dependent-variable observations yᵢ (such as load vs spring extension or time vs free-fall distance) and accumulates power sums Σxᵢ, Σxᵢ², Σyᵢ, and Σxᵢyᵢ.',
      howToUse:
        'Enter or edit each experimental (x, y) measurement pair carefully in consistent physical units, ensuring at least 3 distinct x points for linear/quadratic fits or 4 for cubic fits.',
      commonMistakes:
        'Repeating the same x value or entering swapped (y, x) coordinates distorts the regression slope and can make the normal matrix singular.',
      beforeStarting:
        'Check the units of x and y and inspect whether the physical relationship is expected to be linear, quadratic, or cubic.',
    },
    {
      id: 'cf-degree-selector',
      partKey: 'degreeSelector',
      banglaName: '',
      englishName: 'Polynomial Model & Degree Selector',
      whatItDoes:
        'Sets the order d of the fitting polynomial ŷ(x) = a₀ + a₁x + … + a_d x^d (Degree 1 straight line, Degree 2 parabola, or Degree 3 cubic).',
      howToUse:
        'Start with Degree 1 (straight line) to test linearity, or choose Degree 2 / Degree 3 when the physical law or residual curvature calls for a polynomial model.',
      commonMistakes:
        'Picking a cubic model for purely linear noisy data overfits measurement scatter instead of capturing the physical law.',
      beforeStarting:
        'Confirm you plan to record at least d + 1 distinct x values (and preferably 5–6 points) for your chosen degree.',
    },
    {
      id: 'cf-normal-eq-engine',
      partKey: 'normalEqEngine',
      banglaName: '',
      englishName: 'Normal Equations Solver (XᵀX)a = Xᵀy',
      whatItDoes:
        'Assembles the symmetric normal matrix from power sums Σxᵢᵏ and solves for the optimal coefficients a₀, a₁, …, a_d using Gaussian elimination with partial pivoting.',
      howToUse:
        'After recording your (x, y) data points, inspect the computed coefficients a₀, a₁, … and verify they satisfy the normal equations.',
      commonMistakes:
        'Trying to solve for coefficients before enough distinct x values are recorded leaves the linear system under-determined.',
      beforeStarting:
        'Keep the workbench powered ON so the normal matrix updates consistently with the recorded dataset.',
    },
    {
      id: 'cf-residual-monitor',
      partKey: 'residualMonitor',
      banglaName: '',
      englishName: 'Scatter Curve & Residual Diagnostic Monitor',
      whatItDoes:
        'Plots the measured (xᵢ, yᵢ) scatter alongside the fitted curve ŷ(x) within [x_min, x_max], and computes residuals rᵢ = yᵢ − ŷᵢ, RMSE, and R².',
      howToUse:
        'Check whether the residuals scatter randomly around zero; a systematic U-shape or S-curve indicates a higher-degree polynomial is physically required.',
      commonMistakes:
        'Relying only on R² without checking the residual pattern, or extrapolating the fitted polynomial beyond the recorded x interval.',
      beforeStarting:
        'Observe that both R² and RMSE remain blank until the workbench is powered ON and enough distinct points are recorded.',
    },
    {
      id: 'cf-workbench-power',
      partKey: 'workbenchPower',
      banglaName: '',
      englishName: 'Least-Squares Workbench Power Control',
      whatItDoes:
        'Activates the regression engine, normal-equation solver, and diagnostic readouts.',
      howToUse:
        'Switch the workbench ON after reviewing the dataset and polynomial degree; switch OFF when resetting for a fresh experiment.',
      commonMistakes:
        'Attempting to record measurements or read fitted coefficients while the workbench is still powered OFF.',
      beforeStarting:
        'Verify the workbench initializes in the OFF standby state before beginning observations.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the Experimental Phenomenon & Units',
      instruction:
        'Identify the independent variable x and dependent variable y from the physical apparatus (for example, load vs spring extension for Hooke’s law or time vs distance for free fall).',
      highlightPartKey: 'dataRegister',
    },
    {
      stepNumber: 2,
      title: 'Select the Candidate Polynomial Degree',
      instruction:
        'Choose an initial polynomial degree d (Degree 1 for a straight line y = a₀ + a₁x, Degree 2 for a quadratic parabola, or Degree 3 for a cubic curve) matching the expected physical law.',
      highlightPartKey: 'degreeSelector',
    },
    {
      stepNumber: 3,
      title: 'Energize the Least-Squares Workbench',
      instruction:
        'Switch the workbench power ON to enable data logging, normal-equation assembly, and live scatter/residual diagnostics.',
      highlightPartKey: 'workbenchPower',
    },
    {
      stepNumber: 4,
      title: 'Record Experimental (xᵢ, yᵢ) Data Pairs',
      instruction:
        'Measure and log at least 3 distinct (xᵢ, yᵢ) points spanning the full operating range (at least 4 distinct points for a cubic fit). Edit any mistyped entry directly in the observation table if needed.',
      highlightPartKey: 'dataRegister',
    },
    {
      stepNumber: 5,
      title: 'Form & Solve the Normal Equations',
      instruction:
        'Compute the power sums Σxᵢ, Σxᵢ², Σyᵢ, Σxᵢyᵢ (and higher powers for degree 2 or 3) to assemble (XᵀX)a = Xᵀy, then solve for the least-squares coefficients a₀, a₁, ….',
      highlightPartKey: 'normalEqEngine',
    },
    {
      stepNumber: 6,
      title: 'Evaluate Fitted Values ŷᵢ and Residuals rᵢ',
      instruction:
        'Substitute each measured xᵢ into the fitted polynomial to obtain ŷᵢ, calculate the vertical residual rᵢ = yᵢ − ŷᵢ, and sum the squared residuals SS_res = Σrᵢ².',
      highlightPartKey: 'residualMonitor',
    },
    {
      stepNumber: 7,
      title: 'Compute R², RMSE & Inspect the Residual Plot',
      instruction:
        'Calculate R² = 1 − SS_res / SS_tot and RMSE = √(SS_res / n). Confirm on the scatter plot that the curve tracks the points inside [x_min, x_max] and inspect the residual plot for systematic curvature.',
      highlightPartKey: 'residualMonitor',
    },
    {
      stepNumber: 8,
      title: 'Compare Linear vs Polynomial Fit Quality',
      instruction:
        'Compare R² and RMSE across polynomial degrees on the same recorded dataset to judge whether a straight line suffices or a quadratic/cubic model is physically justified.',
      highlightPartKey: 'degreeSelector',
    },
  ],
};

export default CURVE_FITTING_LEARNING_GUIDE;
