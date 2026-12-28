import { ExperimentLearningGuide } from '../guideShared';

export const GAUSS_ELIMINATION_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'ge-matrix',
      partKey: 'matrixInput',
      banglaName: '',
      englishName: 'Augmented Matrix Register [A | b]',
      whatItDoes:
        'Stores the 3×3 or 4×4 coefficient matrix A and right-hand side constant vector b defining the linear system Ax = b.',
      howToUse:
        'Select a 3×3 or 4×4 preset or edit coefficients a_ij and constants b_i before energizing the elimination stages.',
      commonMistakes:
        'Forgetting to apply row operations to the constant column b alongside matrix A.',
      beforeStarting: 'Verify every equation coefficient and sign in [A | b] while Solver Power is OFF.',
    },
    {
      id: 'ge-pivot',
      partKey: 'pivotUnit',
      banglaName: '',
      englishName: 'Partial Pivoting Comparator',
      whatItDoes:
        'Scans the active column at and below the diagonal to select the row with maximum |a_rk| and swaps it into the pivot row.',
      howToUse:
        'Inspect the highlighted pivot element a_kk and any R_k ↔ R_p row-swap badge at each elimination column.',
      commonMistakes:
        'Skipping partial pivoting when a_kk = 0 or very small, which causes division by zero or severe round-off amplification.',
      beforeStarting: 'Check whether the leading diagonal entry a₁₁ is zero (requiring an immediate R₁ ↔ R_p swap).',
    },
    {
      id: 'ge-elim',
      partKey: 'eliminationCore',
      banglaName: '',
      englishName: 'Forward Elimination Processor',
      whatItDoes:
        'Computes multipliers m_ik = a_ik / a_kk and performs R_i ← R_i − m_ik R_k to clear every entry below the diagonal into upper-triangular form [U | c].',
      howToUse:
        'Step sequentially from Stage 1 (Col 1) through Stage n−1 and verify green 0 entries below the main diagonal.',
      commonMistakes:
        'Recording stages out of order or changing the matrix midway through an elimination run.',
      beforeStarting: 'Confirm all multipliers satisfy |m_ik| ≤ 1 when partial pivoting is active.',
    },
    {
      id: 'ge-backsub',
      partKey: 'backSubUnit',
      banglaName: '',
      englishName: 'Back-Substitution & Residual Verifier',
      whatItDoes:
        'Solves U x = c from the last unknown up to the first and substitutes x back into the original equations to verify r = Ax − b ≈ 0.',
      howToUse:
        'Run the final Back Substitution stage and check that every (Ax)_i matches b_i on the verification bar chart.',
      commonMistakes:
        'Accepting a computed vector without checking residuals against the original unreduced matrix A.',
      beforeStarting: 'Complete all forward elimination columns so [U | c] is upper triangular.',
    },
    {
      id: 'ge-pwr',
      partKey: 'workbenchPower',
      banglaName: '',
      englishName: 'Gauss Solver Workbench Power Switch',
      whatItDoes:
        'Energizes the partial pivoting comparator, matrix reducer, and residual verifier.',
      howToUse:
        'Switch ON after inspecting [A | b] to execute each stage, and switch OFF once the solution is verified.',
      commonMistakes:
        'Attempting to record elimination stages while the solver workbench is powered OFF.',
      beforeStarting: 'Confirm the workbench starts OFF so you inspect the initial equations first.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect Augmented Matrix [A | b] with Solver OFF',
      instruction:
        'Choose the system size (3×3 or 4×4) and verify all coefficients a_ij and constants b_i of the linear system Ax = b while the workbench is OFF.',
      highlightPartKey: 'matrixInput',
    },
    {
      stepNumber: 2,
      title: 'Switch Gauss Solver Workbench ON',
      instruction:
        'Energize the numerical matrix processor to activate partial pivoting, row elimination, and residual monitoring.',
      highlightPartKey: 'workbenchPower',
    },
    {
      stepNumber: 3,
      title: 'Execute Stage 1: Column 1 Partial Pivoting & Elimination',
      instruction:
        'Identify the largest |a_r1| in Column 1, swap that row into Row 1 if required (e.g., R₁ ↔ R₃ when a₁₁ = 0), compute multipliers m_i1 = a_i1 / a₁₁, and record Stage 1.',
      highlightPartKey: 'pivotUnit',
    },
    {
      stepNumber: 4,
      title: 'Eliminate Remaining Columns to Upper Triangular [U | c]',
      instruction:
        'Advance through Column 2 (and Column 3 for 4×4 systems), applying partial pivoting on each sub-column to clear all lower-triangular entries to zero, and record each stage.',
      highlightPartKey: 'eliminationCore',
    },
    {
      stepNumber: 5,
      title: 'Execute & Record Final Back Substitution Stage',
      instruction:
        'Solve the upper-triangular system U x = c from bottom row upward (x_n → … → x₁) and record the completed Back Substitution stage.',
      highlightPartKey: 'backSubUnit',
    },
    {
      stepNumber: 6,
      title: 'Inspect Step-by-Step Augmented Matrix Progression',
      instruction:
        'Verify on the matrix progression panel that every stage [A^(k) | b^(k)] reduces cleanly toward upper-triangular form [U | c] with zero lower entries.',
      highlightPartKey: 'eliminationCore',
    },
    {
      stepNumber: 7,
      title: 'Verify Direct Substitution (Ax)_i = b_i on Residual Chart',
      instruction:
        'Compare substituted values (Ax)_i against original constants b_i across every equation and confirm each residual |r_i| is effectively zero.',
      highlightPartKey: 'backSubUnit',
    },
    {
      stepNumber: 8,
      title: 'Review Verified Solution, Residual Error & Switch Solver OFF',
      instruction:
        'Inspect the step-by-step calculation and Result section confirming the verified solution vector and ‖Ax − b‖_∞ ≈ 0, then switch the solver OFF.',
      highlightPartKey: 'workbenchPower',
    },
  ],
};

export default GAUSS_ELIMINATION_LEARNING_GUIDE;
