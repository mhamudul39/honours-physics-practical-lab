import type { LabReportContent, VivaItem } from '../sharedTexts';

export const HEAT_WAVE_TEXTS = {
  pageTitle: 'Heat and Wave Equation',
  objective:
    'To solve the 1D Heat Equation (∂u/∂t = α ∂²u/∂x²) using the explicit Forward-Time Central-Space (FTCS) scheme and the 1D Wave Equation (∂²u/∂t² = c² ∂²u/∂x²) using the explicit central-difference scheme, enforce their numerical stability criteria (r ≤ 0.5 and λ ≤ 1.0), and verify the spatial profiles u(x, t) across multiple times against analytical solutions.',
  formulaSummary:
    'Heat FTCS: r = αΔt / Δx² ≤ 0.5  |  Wave CFL: λ = cΔt / Δx ≤ 1.0  |  Fixed Boundaries: u(0, t) = u(L, t) = 0',
} as const;

export const HEAT_WAVE_PRECAUTIONS: string[] = [
  'Always check the FTCS stability parameter r = αΔt / Δx² ≤ 0.5 before stepping the explicit 1D Heat Equation; exceeding 0.5 causes rapid oscillatory blow-up.',
  'Always verify the Courant-Friedrichs-Lewy (CFL) number λ = cΔt / Δx ≤ 1.0 before stepping the explicit 1D Wave Equation.',
  'Enforce the fixed Dirichlet boundary values u(0, t) = 0 and u(L, t) = 0 at every time step without updating the boundary nodes with the interior stencil.',
  'For the Wave Equation starting from rest (∂u/∂t = 0 at t = 0), compute the first time level u(i, 1) using the Taylor-expanded half-step formula u(i, 1) = u(i, 0) + ½λ²[u(i+1, 0) − 2u(i, 0) + u(i−1, 0)].',
  'Keep the PDE mode, initial condition, and physical parameter (α or c) unchanged while building a time-evolution series in the observation table.',
  'Record snapshots at t = 0 and at least two later times so both thermal decay (or wave phase inversion) and spatial smoothness can be verified on the multi-curve graph.',
];

export const HEAT_WAVE_REPORT: LabReportContent = {
  objective: HEAT_WAVE_TEXTS.objective,
  theory: [
    'The 1D Heat Equation ∂u/∂t = α ∂²u/∂x² governs thermal diffusion along a uniform rod of length L = 1.0 m with ends held at 0 °C. Discretizing space into N_x intervals of width Δx = L / N_x and time into steps Δt yields the explicit FTCS update u(i, n+1) = u(i, n) + r[u(i+1, n) − 2u(i, n) + u(i−1, n)], where r = αΔt / Δx². Von Neumann stability analysis proves that numerical errors decay only when r ≤ 0.5.',
    'The 1D Wave Equation ∂²u/∂t² = c² ∂²u/∂x² describes transverse vibrations of a stretched string with fixed ends u(0, t) = u(L, t) = 0 and wave speed c. Applying second-order central differences in both space and time produces u(i, n+1) = 2u(i, n) − u(i, n−1) + λ²[u(i+1, n) − 2u(i, n) + u(i−1, n)], where λ = cΔt / Δx is the Courant number. Stability requires the CFL condition λ ≤ 1.0.',
    'For a sinusoidal initial profile u(x, 0) = A sin(πx/L), the exact heat solution decays exponentially as A sin(πx/L) exp(−α(π/L)²t), while the exact wave solution oscillates harmonically as A sin(πx/L) cos(cπt/L) with period T = 2L/c.',
  ],
  formula:
    'Heat: u_i^{n+1} = u_i^n + r(u_{i+1}^n − 2u_i^n + u_{i−1}^n), r = αΔt/Δx² ≤ 0.5  |  Wave: u_i^{n+1} = 2u_i^n − u_i^{n−1} + λ²(u_{i+1}^n − 2u_i^n + u_{i−1}^n), λ = cΔt/Δx ≤ 1.0',
  apparatus: [
    'Numerical Methods Workstation running explicit finite-difference PDE solver (FTCS & central-difference)',
    '1D physical reference models: insulated metal rod (L = 1.0 m) with 0 °C heat sinks and fixed-end stretched string',
    'Analytical Fourier-series reference evaluator for exact error computation',
  ],
  procedure: [
    'Confirm the laboratory PDE workstation starts powered OFF. Inspect the 1D rod/string schematic, grid stencil, and boundary conditions u(0, t) = u(L, t) = 0, then switch Power ON.',
    'Select either the 1D Heat Equation (FTCS) or 1D Wave Equation (CFL) mode, choose an initial profile u(x, 0), and set the physical parameter (diffusivity α or wave speed c).',
    'Choose the spatial grid spacing Δx = L / N_x and time step Δt, then verify the stability indicator shows r ≤ 0.50 (Heat) or λ ≤ 1.00 (Wave). Briefly verify that exceeding the limit triggers the stability warning.',
    'Set snapshot time t = 0.00 s and record the initial profile u(x, 0) into the observation table.',
    'Advance the snapshot time t to at least two subsequent values (for example t = 2.0 s, 5.0 s, 10.0 s for Heat; or t = 0.25 s, 0.50 s, 1.00 s for Wave) and record each spatial profile.',
    'Inspect the multi-curve u(x, t) vs x graph to verify smooth exponential cooling (Heat) or phase-reversing standing oscillation (Wave), compare probe values against exact analytical values, then switch Power OFF.',
  ],
  discussion: [
    'When r ≤ 0.5 (Heat) or λ ≤ 1.0 (Wave), the explicit finite-difference schemes closely tracked the exact Fourier analytical solutions with small truncation error proportional to O(Δt, Δx²) for FTCS and O(Δt², Δx²) for the central-difference wave scheme.',
    'Plotting all recorded times on a single u vs x graph visually demonstrates parabolic diffusive smoothing in the Heat Equation versus hyperbolic non-dissipative oscillation in the Wave Equation.',
  ],
  precautions: HEAT_WAVE_PRECAUTIONS,
};

export const HEAT_WAVE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the stability condition for the explicit FTCS scheme applied to the 1D Heat Equation?',
    answer:
      'The mesh Fourier number r = αΔt / Δx² must satisfy r ≤ 0.5. If r > 0.5, high-frequency round-off errors grow exponentially at every step and destroy the solution.',
  },
  {
    id: 2,
    question: 'What does the CFL condition λ = cΔt / Δx ≤ 1 mean physically for the 1D Wave Equation?',
    answer:
      'In one time step Δt, a physical wave travels a distance cΔt. Requiring λ ≤ 1 ensures that the numerical domain of dependence covers the physical wave propagation distance (the wave cannot jump across more than one grid cell Δx per step).',
  },
  {
    id: 3,
    question: 'Why does halving the spatial grid spacing Δx make the explicit Heat Equation four times more expensive in time steps?',
    answer:
      'Because the stability limit Δt ≤ Δx² / (2α) scales with Δx². Halving Δx forces Δt to be reduced by a factor of 4, requiring 4 times as many time steps to reach the same final time t.',
  },
  {
    id: 4,
    question: 'How is the first time step u(i, 1) computed in the explicit Wave Equation when the string starts from rest?',
    answer:
      'Using a second-order Taylor expansion with ∂u/∂t(x, 0) = 0, the ghost level u(i, −1) equals u(i, 1), which simplifies the first step to u(i, 1) = u(i, 0) + ½λ²[u(i+1, 0) − 2u(i, 0) + u(i−1, 0)].',
  },
  {
    id: 5,
    question: 'What is the fundamental qualitative difference between solutions of the Heat Equation and the Wave Equation?',
    answer:
      'The Heat Equation is parabolic and dissipative: sharp features smooth out and amplitudes decay exponentially toward steady state. The Wave Equation is hyperbolic and energy-conserving: disturbances travel at speed c and oscillate indefinitely without damping.',
  },
  {
    id: 6,
    question: 'What are Dirichlet boundary conditions in this experiment?',
    answer:
      'Dirichlet boundary conditions prescribe the exact value of u at the endpoints for all time—here u(0, t) = 0 and u(L, t) = 0 (ice-water sinks at both ends of a rod, or clamped endpoints of a stretched string).',
  },
  {
    id: 7,
    question: 'For a stretched string of length L = 1.0 m and wave speed c = 1.0 m/s in its fundamental sine mode, what is the oscillation period T?',
    answer:
      'The fundamental wavelength is λ_1 = 2L = 2.0 m, so the period is T = 2L / c = 2.0 s. At t = T/2 = 1.0 s the wave completely inverts to −sin(πx/L).',
  },
  {
    id: 8,
    question: 'Why does a two-mode initial temperature distribution smooth into a single sine wave at large times in the Heat Equation?',
    answer:
      'The m-th Fourier mode decays as exp(−α(mπ/L)²t). Because the decay rate scales as m², the second mode (m = 2) decays four times faster than the fundamental mode (m = 1), leaving only the fundamental sine shape at later times.',
  },
];
