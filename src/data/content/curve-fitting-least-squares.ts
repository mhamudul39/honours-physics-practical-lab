import { LabReportContent, VivaItem } from '../sharedTexts';

export const CURVE_FIT_TEXTS = {
  objective:
    'To fit a straight line (y = a₀ + a₁x) and higher-degree polynomials (quadratic and cubic) to experimental (x, y) data by the method of least squares, compute the fitted coefficients from the normal equations, evaluate residuals and R², and judge the best-fitting physical model.',
  formulaBanner:
    'Minimize S = Σ (yᵢ − ŷᵢ)²  ⇒  Normal Equations: (XᵀX) a = Xᵀy  |  R² = 1 − SS_res / SS_tot  |  RMSE = √(SS_res / n)',
};

export const CURVE_FIT_PRECAUTIONS: string[] = [
  'Record at least d + 1 distinct x values for a degree-d polynomial (minimum 3 distinct points for linear or quadratic fits, and 4 for cubic fits) so the normal matrix (XᵀX) is non-singular.',
  'Inspect the residual plot rᵢ = yᵢ − ŷᵢ vs xᵢ alongside R²: a systematic U-shaped or wave-like residual pattern means the chosen polynomial degree is too low for the physical law.',
  'Never extrapolate a polynomial fit beyond the measured range [x_min, x_max]; higher-degree polynomials can diverge sharply outside the experimental domain.',
  'Avoid overfitting small datasets with an unnecessarily high polynomial degree; prefer the lowest degree that captures the physical trend with random, small residuals.',
  'Verify every (xᵢ, yᵢ) entry for transcription errors or outliers, because squaring the residuals gives extreme points disproportionate leverage on the fitted curve.',
  'Keep consistent units across all xᵢ and yᵢ readings before computing sums Σxᵢ, Σxᵢ², Σyᵢ, and Σxᵢyᵢ.',
];

export const CURVE_FIT_REPORT: LabReportContent = {
  objective: CURVE_FIT_TEXTS.objective,
  theory: [
    'Given n experimental observations (x₁, y₁), …, (xₙ, yₙ), the method of least squares fits a degree-d polynomial ŷ(x) = a₀ + a₁x + … + a_d x^d by minimizing the sum of squared vertical residuals S = Σᵢ (yᵢ − ŷ(xᵢ))².',
    'Setting ∂S/∂aₖ = 0 for k = 0, …, d yields the (d + 1) × (d + 1) linear system of normal equations (XᵀX)a = Xᵀy. For a straight line y = a₀ + a₁x, this reduces to n·a₀ + (Σxᵢ)a₁ = Σyᵢ and (Σxᵢ)a₀ + (Σxᵢ²)a₁ = Σxᵢyᵢ.',
    'Goodness of fit is quantified by the coefficient of determination R² = 1 − SS_res / SS_tot and the root-mean-square error RMSE = √(SS_res / n). Comparing linear and polynomial R² alongside the residual plot rᵢ = yᵢ − ŷᵢ vs xᵢ reveals whether the physical data follows a straight line or a curved law.',
  ],
  formula:
    'Linear: n·a₀ + (Σx)a₁ = Σy, (Σx)a₀ + (Σx²)a₁ = Σxy  |  General: (XᵀX)a = Xᵀy  |  R² = 1 − SS_res / SS_tot',
  apparatus: [
    'Numerical Methods Computer Workbench (Least-Squares Regression Module)',
    'Editable (x, y) Experimental Data Register (Hooke’s Law, Free-Fall & Thermocouple datasets)',
    'Normal Equations Matrix Solver (Gaussian Elimination with Partial Pivoting)',
    'Scatter Plot, Fitted Curve Overlay & Residual Diagnostic Monitor',
  ],
  procedure: [
    'With the Least-Squares Workbench OFF, select an experimental dataset (such as Hooke’s Law linear extension, free-fall quadratic distance, or thermocouple cubic EMF) and choose the candidate polynomial degree.',
    'Switch the Least-Squares Workbench ON to enable measurement logging and normal-equation assembly.',
    'Record at least 3 distinct (xᵢ, yᵢ) data points spanning the experimental domain (at least 4 distinct points for a cubic fit). Edit any mistyped entry directly in the observation table if needed.',
    'Inspect the assembled normal equations (XᵀX)a = Xᵀy and the solved coefficients a₀, a₁, …, a_d.',
    'Examine the scatter plot with fitted curve ŷ(x) bounded to [x_min, x_max] and inspect the residual plot rᵢ = yᵢ − ŷᵢ vs xᵢ for random scatter around zero.',
    'Review the calculated R², RMSE, and linear-versus-polynomial comparison in the Result section to determine the best-fitting physical model.',
  ],
  discussion: [
    'For linear physical laws such as Hooke’s law, a degree-1 straight line achieves R² > 0.999 with small, unpatterned residuals around zero, so higher polynomial degrees are unnecessary.',
    'For curved physical laws such as free-fall motion s = ½gt², a quadratic polynomial raises R² from ~0.946 (linear) to ~0.9999 and eliminates the U-shaped residual trend.',
  ],
  precautions: CURVE_FIT_PRECAUTIONS,
};

export const CURVE_FIT_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the principle of least squares in curve fitting?',
    answer:
      'The principle of least squares chooses the curve parameters a₀, a₁, …, a_d that minimize the sum of the squares of vertical deviations (residuals) S = Σ(yᵢ − ŷᵢ)² between measured yᵢ values and predicted curve values ŷᵢ.',
  },
  {
    id: 2,
    question: 'How are the normal equations derived for fitting a straight line y = a₀ + a₁x?',
    answer:
      'Differentiate S(a₀, a₁) = Σ(yᵢ − a₀ − a₁xᵢ)² partially with respect to a₀ and a₁ and set both derivatives to zero. This gives n·a₀ + (Σxᵢ)a₁ = Σyᵢ and (Σxᵢ)a₀ + (Σxᵢ²)a₁ = Σxᵢyᵢ.',
  },
  {
    id: 3,
    question: 'Why do we minimize the sum of squared residuals instead of the simple sum of residuals?',
    answer:
      'Positive and negative residuals cancel out in a plain sum Σ(yᵢ − ŷᵢ), allowing infinitely many poor lines to give a zero sum. Squaring makes every deviation non-negative, penalizes large errors more heavily, and yields a smooth differentiable function with a unique linear system.',
  },
  {
    id: 4,
    question: 'What is the minimum number of distinct x data points needed to fit a degree-d polynomial?',
    answer:
      'At least d + 1 distinct x values are required so the (d + 1) × (d + 1) normal matrix (XᵀX) is invertible. In practice, more than d + 1 points are needed so degrees of freedom remain to measure experimental scatter and residuals.',
  },
  {
    id: 5,
    question: 'What does the coefficient of determination R² represent?',
    answer:
      'R² = 1 − SS_res / SS_tot measures the fraction of total variance in y explained by the fitted model. R² close to 1 indicates the curve tracks the data tightly, whereas R² near 0 means the model performs no better than a horizontal line at the mean ȳ.',
  },
  {
    id: 6,
    question: 'Why should you inspect the residual plot rᵢ = yᵢ − ŷᵢ even when R² looks high?',
    answer:
      'A high R² can still hide systematic curvature (for example, fitting a straight line to free-fall quadratic data gives R² ≈ 0.94 but a pronounced U-shaped residual curve). Random residuals scattered evenly around zero confirm the chosen model degree is appropriate.',
  },
  {
    id: 7,
    question: 'What happens if you fit a polynomial whose degree is too high for a noisy dataset?',
    answer:
      'The curve overfits random measurement noise rather than the underlying physical law, producing wild oscillations between data points and poor predictive accuracy.',
  },
  {
    id: 8,
    question: 'Why is the straight-line least-squares fit guaranteed to pass through the centroid (x̄, ȳ)?',
    answer:
      'Dividing the first normal equation n·a₀ + (Σxᵢ)a₁ = Σyᵢ by n yields a₀ + a₁x̄ = ȳ, which proves that ŷ(x̄) = ȳ and the sum of residuals Σ(yᵢ − ŷᵢ) is identically zero.',
  },
];
