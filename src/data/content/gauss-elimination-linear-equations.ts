import { LabReportContent, VivaItem } from '../sharedTexts';

export const GAUSS_TEXTS = {
  objective:
    'To solve a 3×3 or 4×4 system of linear algebraic equations Ax = b by Gauss Elimination with partial pivoting and back substitution, and to verify the computed solution vector by direct substitution Ax − b ≈ 0.',
  formulaBanner:
    'Augmented [A | b] → Partial Pivot (max |a_rk|) → Row Elim: R_i ← R_i − (a_ik / a_kk) R_k → Upper [U | c] → Back Sub: x_i = (c_i − Σ_{j>i} U_ij x_j) / U_ii',
};

export const GAUSS_PRECAUTIONS: string[] = [
  'Always inspect the active column at or below the diagonal and perform partial pivoting (row swap) before dividing by the pivot element a_kk to prevent division by zero and limit round-off amplification.',
  'Apply every row swap and row elimination operation identically to the right-hand side vector b inside the augmented matrix [A | b].',
  'Verify that no pivot becomes zero (|a_kk| < 10⁻¹⁰); a zero pivot across the entire sub-column indicates a singular matrix with no unique solution.',
  'Keep the input matrix [A | b] unchanged while recording all elimination stages and back substitution for a single system run.',
  'Always check the final solution vector x by direct substitution into the original unreduced equations Ax = b and confirm that the maximum residual ‖Ax − b‖_∞ is essentially zero.',
];

export const GAUSS_REPORT: LabReportContent = {
  objective: GAUSS_TEXTS.objective,
  theory: [
    'A system of n linear algebraic equations in n unknowns is written in matrix form as A x = b, where A is an n×n coefficient matrix, x is the column vector of unknowns, and b is the constant vector. Writing [A | b] forms the n×(n+1) augmented matrix.',
    'In Forward Elimination, elementary row operations transform [A | b] column by column into an equivalent upper-triangular system [U | c]. At column k, Partial Pivoting selects the row p ≥ k with the largest absolute entry |a_pk| and swaps rows k and p. Each row i > k is then updated via R_i ← R_i − m_ik R_k with multiplier m_ik = a_ik / a_kk so that all entries below the diagonal become zero.',
    'Once upper triangular form [U | c] is achieved, Back Substitution solves for the unknowns in reverse order from x_n up to x_1 using x_i = (c_i − Σ_{j=i+1}^n U_ij x_j) / U_ii. Multiplying the original matrix A by the computed vector x checks the residual vector r = Ax − b, whose infinity norm ‖r‖_∞ quantifies numerical accuracy.',
  ],
  formula:
    'm_ik = a_ik / a_kk   |   R_i ← R_i − m_ik R_k   |   x_i = (c_i − Σ_{j=i+1}^n U_ij x_j) / U_ii   |   r = Ax − b',
  apparatus: [
    'Numerical Linear Algebra Workbench (IEEE-754 double-precision matrix processor)',
    'Augmented Matrix Register [A | b] configurable for 3×3 and 4×4 linear systems',
    'Partial Pivoting Comparator & Row-Interchange Unit',
    'Forward Elimination Multiplier Engine & Upper-Triangular Register [U | c]',
    'Back-Substitution Solver & Residual Verification Monitor (Ax vs b)',
  ],
  procedure: [
    'With the Solver Workbench OFF, choose the system size (3×3 or 4×4) and enter or load the augmented matrix [A | b] of the linear equations.',
    'Switch the Solver Workbench ON to energize the pivoting comparator and elimination processor.',
    'Run Stage 1 (Column 1 Pivot & Elimination): inspect the pivot element, record any partial-pivot row swap and multipliers m_i1, and observe the zeros formed below a₁₁.',
    'Advance sequentially through each remaining elimination column (Stage 2 for 3×3; Stages 2 and 3 for 4×4) until the augmented matrix reaches upper-triangular form [U | c], recording each stage.',
    'Run the final Back Substitution stage to solve for x = (x₁, x₂, …, x_n) from bottom row to top row and record the completed solution stage.',
    'Verify the computed solution by direct substitution (Ax)_i vs b_i, inspect the residual bar chart, and confirm that the maximum residual ‖Ax − b‖_∞ ≈ 0.',
  ],
  discussion: [
    'Partial pivoting guarantees that every elimination multiplier satisfies |m_ik| ≤ 1, eliminating zero-pivot breakdowns (such as a₁₁ = 0) and suppressing floating-point round-off growth.',
    'Direct substitution into the original equations confirms that the computed vector x satisfies Ax = b to machine precision with negligible residual norm.',
  ],
  precautions: GAUSS_PRECAUTIONS,
};

export const GAUSS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the purpose of partial pivoting in Gauss elimination?',
    answer:
      'Partial pivoting swaps the current pivot row with the row below it having the largest absolute column entry |a_pk|, preventing division by zero and keeping all multipliers |m_ik| ≤ 1 to minimize floating-point round-off error.',
  },
  {
    id: 2,
    question: 'Why must elementary row operations be applied to the augmented matrix [A | b] rather than A alone?',
    answer:
      'Because each row represents an equation; scaling, swapping, or combining equations must modify the right-hand side constant b identically so the transformed upper-triangular system has the exact same solution vector x.',
  },
  {
    id: 3,
    question: 'How does Gauss elimination detect a singular or inconsistent system?',
    answer:
      'If the maximum absolute entry available in the current sub-column (at or below the diagonal) is zero, no non-zero pivot exists, meaning det(A) = 0 and the system has either infinitely many solutions or no solution.',
  },
  {
    id: 4,
    question: 'What is the computational complexity (floating-point operation count) of Gauss elimination for an n×n matrix?',
    answer:
      'Forward elimination requires approximately (2/3)n³ arithmetic operations (O(n³)), whereas back substitution requires only about n² operations (O(n²)).',
  },
  {
    id: 5,
    question: 'What is the difference between partial pivoting and complete pivoting?',
    answer:
      'Partial pivoting searches only down the current column (row swaps only), while complete pivoting searches the entire remaining submatrix (requiring both row swaps and column swaps that reorder the unknown variables).',
  },
  {
    id: 6,
    question: 'How does back substitution recover the unknowns after forward elimination finishes?',
    answer:
      'Starting from the last equation U_nn x_n = c_n, each unknown x_i is computed in reverse order (i = n, n−1, …, 1) by subtracting already-found terms Σ_{j>i} U_ij x_j from c_i and dividing by the diagonal pivot U_ii.',
  },
  {
    id: 7,
    question: 'What is the residual vector r and how is it used to verify a computed solution?',
    answer:
      'The residual vector is r = A x_computed − b evaluated using the original matrix A and vector b. If ‖r‖_∞ ≈ 0, the computed vector satisfies every original equation accurately.',
  },
  {
    id: 8,
    question: 'Does swapping two rows during partial pivoting change the solution vector x of Ax = b?',
    answer:
      'No. Swapping two rows only reorders the equations in the system; it flips the sign of det(A) but leaves the solution vector x completely unchanged.',
  },
];
