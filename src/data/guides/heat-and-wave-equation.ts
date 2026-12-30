import type { ExperimentLearningGuide } from '../guideShared';

const heatAndWaveEquationGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'pde-domain',
      partKey: 'physicalDomain',
      banglaName: '1D Physical Domain (Heated Rod / Stretched String)',
      englishName: '1D Physical Domain (Heated Rod / Stretched String)',
      whatItDoes:
        'Visualizes the temperature profile u(x, t) along a 1.0 m rod with 0 °C boundary sinks (Heat mode) or transverse displacement of a 1.0 m clamped string (Wave mode), plus a movable probe at x_probe.',
      howToUse:
        'Watch how the spatial profile evolves as you advance snapshot time t and move the probe marker along x to compare numerical vs exact values.',
      commonMistakes:
        'Confusing the rod thermal decay with standing-wave oscillation or ignoring that both endpoints remain pinned at u = 0.',
      beforeStarting:
        'Confirm the workstation starts powered OFF and check whether you are solving the Heat Equation or the Wave Equation.',
    },
    {
      id: 'pde-stencil',
      partKey: 'stencilMonitor',
      banglaName: 'Finite-Difference Grid & Stability Monitor',
      englishName: 'Finite-Difference Grid & Stability Monitor',
      whatItDoes:
        'Displays the space-time mesh (Δx = L / N_x, Δt) and continuously evaluates the FTCS stability parameter r = αΔt / Δx² (must be ≤ 0.50) or the Wave CFL number λ = cΔt / Δx (must be ≤ 1.00).',
      howToUse:
        'Before advancing time or recording a snapshot, check that the stability badge is green (STABLE). If it turns red (UNSTABLE), decrease Δt or reduce N_x.',
      commonMistakes:
        'Increasing N_x (making Δx finer) without also reducing Δt, which causes r = αΔt / Δx² to exceed 0.50.',
      beforeStarting:
        'Verify your chosen (N_x, Δt, α or c) combination satisfies the stability inequality.',
    },
    {
      id: 'pde-probe',
      partKey: 'probeReadout',
      banglaName: 'Numerical vs Exact Analytical Probe',
      englishName: 'Numerical vs Exact Analytical Probe',
      whatItDoes:
        'Compares the finite-difference value u_num(x_probe, t) against the exact Fourier-series analytical solution u_exact(x_probe, t) to quantify discretization error.',
      howToUse:
        'Keep the probe at x = 0.50 m (or another interior node) across multiple recorded times to observe quantitative agreement and maximum percentage error.',
      commonMistakes:
        'Placing the probe at a boundary node x = 0 or x = L where u is trivially zero for all t.',
      beforeStarting:
        'Record the t = 0.00 s initial condition first, then record at least two later times.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Confirm workstation starts OFF, then power ON',
      instruction:
        'Check that the PDE simulation bench starts in Power OFF standby, inspect the 1D boundary conditions u(0, t) = u(L, t) = 0, and switch Workstation Power ON.',
      highlightPartKey: 'physicalDomain',
    },
    {
      stepNumber: 2,
      title: 'Select PDE mode, initial profile, and physical constant',
      instruction:
        'Choose either 1D Heat Equation (FTCS) with diffusivity α or 1D Wave Equation (CFL) with wave speed c, and select the initial condition u(x, 0).',
      highlightPartKey: 'physicalDomain',
    },
    {
      stepNumber: 3,
      title: 'Verify numerical stability criterion (r ≤ 0.5 or λ ≤ 1.0)',
      instruction:
        'Set grid divisions N_x (giving Δx = L / N_x) and time step Δt. Confirm the stability monitor reads STABLE before advancing time; observe that exceeding the limit refuses execution.',
      highlightPartKey: 'stencilMonitor',
    },
    {
      stepNumber: 4,
      title: 'Record the initial profile at t = 0.00 s',
      instruction:
        'With snapshot time t = 0.00 s, inspect the initial spatial distribution and record it as your first time snapshot in the observation table.',
      highlightPartKey: 'probeReadout',
    },
    {
      stepNumber: 5,
      title: 'Advance time t and record multiple snapshots',
      instruction:
        'Step snapshot time t to at least two later instants (e.g., t = 2.0 s, 5.0 s, 10.0 s for Heat; or t = 0.25 s, 0.50 s, 1.00 s for Wave) and record each profile.',
      highlightPartKey: 'probeReadout',
    },
    {
      stepNumber: 6,
      title: 'Inspect multi-curve u(x, t) graph and percentage error',
      instruction:
        'Compare all recorded time curves on the single u vs x graph, review the analytical percentage error in Calculation and Result, then switch Power OFF.',
      highlightPartKey: 'stencilMonitor',
    },
  ],
};

export default heatAndWaveEquationGuide;
