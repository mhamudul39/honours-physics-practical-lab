export type PdeMode = 'heat' | 'wave';
export type InitialConditionId = 'sine' | 'two-mode' | 'gaussian';

export interface PdeSetup {
  mode: PdeMode;
  initialCondition: InitialConditionId;
  param: number; // alpha (m^2/s) for heat, c (m/s) for wave
}

export interface PdeModeSpec {
  id: PdeMode;
  label: string;
  shortLabel: string;
  pdeEquation: string;
  schemeName: string;
  stabilitySymbol: string;
  stabilityFormula: string;
  stabilityLimit: number;
  paramLabel: string;
  paramUnit: string;
  defaultParam: number;
  paramMin: number;
  paramMax: number;
  paramStep: number;
  defaultDt: number;
  dtMin: number;
  dtMax: number;
  dtStep: number;
  quickTimes: number[];
  tMax: number;
  tStep: number;
  yLabel: string;
  yUnit: string;
}

export const ROD_LENGTH_M = 1.0;
export const PDE_MIN_READINGS = 3;
export const NX_OPTIONS = [10, 20, 25, 40] as const;

export const PDE_MODE_SPECS: Record<PdeMode, PdeModeSpec> = {
  heat: {
    id: 'heat',
    label: '1D Heat Equation (Explicit FTCS)',
    shortLabel: 'Heat (FTCS)',
    pdeEquation: '∂u/∂t = α ∂²u/∂x²',
    schemeName: 'Forward-Time Central-Space (FTCS)',
    stabilitySymbol: 'r',
    stabilityFormula: 'r = α Δt / Δx² ≤ 0.50',
    stabilityLimit: 0.5,
    paramLabel: 'Thermal Diffusivity α',
    paramUnit: 'm²/s',
    defaultParam: 0.01,
    paramMin: 0.005,
    paramMax: 0.03,
    paramStep: 0.005,
    defaultDt: 0.05,
    dtMin: 0.01,
    dtMax: 0.25,
    dtStep: 0.01,
    quickTimes: [0.0, 2.0, 5.0, 10.0, 15.0],
    tMax: 20.0,
    tStep: 0.5,
    yLabel: 'Temperature u (°C)',
    yUnit: '°C',
  },
  wave: {
    id: 'wave',
    label: '1D Wave Equation (Explicit Central-Difference)',
    shortLabel: 'Wave (CFL)',
    pdeEquation: '∂²u/∂t² = c² ∂²u/∂x²',
    schemeName: 'Explicit Second-Order Central-Difference',
    stabilitySymbol: 'λ',
    stabilityFormula: 'λ = c Δt / Δx ≤ 1.00',
    stabilityLimit: 1.0,
    paramLabel: 'Wave Speed c',
    paramUnit: 'm/s',
    defaultParam: 1.0,
    paramMin: 0.5,
    paramMax: 2.0,
    paramStep: 0.25,
    defaultDt: 0.025,
    dtMin: 0.005,
    dtMax: 0.1,
    dtStep: 0.005,
    quickTimes: [0.0, 0.25, 0.5, 0.75, 1.0],
    tMax: 2.0,
    tStep: 0.05,
    yLabel: 'Displacement u (cm)',
    yUnit: 'cm',
  },
};

export interface InitialConditionSpec {
  id: InitialConditionId;
  label: string;
  heatFormula: string;
  waveFormula: string;
}

export const INITIAL_CONDITIONS: Record<InitialConditionId, InitialConditionSpec> = {
  sine: {
    id: 'sine',
    label: 'Fundamental Sine Mode',
    heatFormula: 'u(x, 0) = 100 sin(πx / L) °C',
    waveFormula: 'u(x, 0) = 1.00 sin(πx / L) cm',
  },
  'two-mode': {
    id: 'two-mode',
    label: 'Two-Mode Superposition',
    heatFormula: 'u(x, 0) = 80 sin(πx/L) + 30 sin(2πx/L) °C',
    waveFormula: 'u(x, 0) = 0.80 sin(πx/L) + 0.35 sin(2πx/L) cm',
  },
  gaussian: {
    id: 'gaussian',
    label: 'Central Gaussian Pulse',
    heatFormula: 'u(x, 0) = 100 exp(−40(x − L/2)²) °C',
    waveFormula: 'u(x, 0) = 1.00 exp(−50(x − L/2)²) cm',
  },
};

export interface PdeProfilePoint {
  x: number;
  u: number;
  uExact: number;
}

export interface PdeSimulationResult {
  mode: PdeMode;
  initialCondition: InitialConditionId;
  nx: number;
  dx: number;
  dt: number;
  param: number;
  targetTime: number;
  actualTime: number;
  steps: number;
  stabilityNumber: number;
  stabilityLimit: number;
  stable: boolean;
  stabilityWarning: string | null;
  probeX: number;
  uProbeNumerical: number;
  uProbeExact: number;
  maxAbsError: number;
  percentError: number;
  maxAmplitude: number;
  profile: PdeProfilePoint[];
}

export interface PdeReading {
  id: string;
  time: number;
  nx: number;
  dx: number;
  dt: number;
  stabilityNumber: number;
  probeX: number;
  uProbeNumerical: number;
  uProbeExact: number;
  percentError: number;
  maxAmplitude: number;
  profile: PdeProfilePoint[];
  setup: PdeSetup;
}

export interface PdeSummary {
  count: number;
  unlocked: boolean;
  recordedSetup: PdeSetup;
  setupMismatch: boolean;
  meanPercentError: number;
  maxStabilityNumber: number;
  minRecordedTime: number;
  maxRecordedTime: number;
  verdict: string;
}

/** Evaluates initial profile u(x, 0) with exact fixed boundaries u(0)=u(L)=0. */
export function initialProfileValue(
  mode: PdeMode,
  ic: InitialConditionId,
  x: number,
  L: number = ROD_LENGTH_M
): number {
  if (x <= 1e-12 || x >= L - 1e-12) return 0;
  const amp = mode === 'heat' ? 100 : 1.0;
  if (ic === 'sine') {
    return amp * Math.sin((Math.PI * x) / L);
  }
  if (ic === 'two-mode') {
    return mode === 'heat'
      ? 80 * Math.sin((Math.PI * x) / L) + 30 * Math.sin((2 * Math.PI * x) / L)
      : 0.8 * Math.sin((Math.PI * x) / L) + 0.35 * Math.sin((2 * Math.PI * x) / L);
  }
  // Gaussian pulse anchored to 0 at boundaries
  const k = mode === 'heat' ? 40 : 50;
  const edge = Math.exp(-k * 0.25 * L * L);
  return (amp * (Math.exp(-k * (x - L / 2) * (x - L / 2)) - edge)) / (1 - edge);
}

/** Precomputes Fourier sine series coefficients b_m for Gaussian analytical reference. */
function gaussianSineCoefficients(
  mode: PdeMode,
  numModes: number = 25,
  L: number = ROD_LENGTH_M
): number[] {
  const coeffs: number[] = [];
  const samples = 200;
  const h = L / samples;
  for (let m = 1; m <= numModes; m++) {
    let integral = 0;
    for (let j = 1; j < samples; j++) {
      const x = j * h;
      const fx = initialProfileValue(mode, 'gaussian', x, L);
      integral += fx * Math.sin((m * Math.PI * x) / L);
    }
    coeffs.push((2 / L) * integral * h);
  }
  return coeffs;
}

const GAUSS_COEFFS_HEAT = gaussianSineCoefficients('heat');
const GAUSS_COEFFS_WAVE = gaussianSineCoefficients('wave');

/** Evaluates the exact analytical solution u_exact(x, t) for comparison. */
export function exactPdeSolution(
  mode: PdeMode,
  ic: InitialConditionId,
  x: number,
  t: number,
  param: number,
  L: number = ROD_LENGTH_M
): number {
  if (x <= 1e-12 || x >= L - 1e-12) return 0;

  if (mode === 'heat') {
    const k1 = Math.PI / L;
    if (ic === 'sine') {
      return 100 * Math.sin(k1 * x) * Math.exp(-param * k1 * k1 * t);
    }
    if (ic === 'two-mode') {
      const k2 = (2 * Math.PI) / L;
      return (
        80 * Math.sin(k1 * x) * Math.exp(-param * k1 * k1 * t) +
        30 * Math.sin(k2 * x) * Math.exp(-param * k2 * k2 * t)
      );
    }
    let sum = 0;
    for (let m = 1; m <= GAUSS_COEFFS_HEAT.length; m++) {
      const km = (m * Math.PI) / L;
      sum += GAUSS_COEFFS_HEAT[m - 1] * Math.sin(km * x) * Math.exp(-param * km * km * t);
    }
    return sum;
  }

  // Wave equation
  const k1 = Math.PI / L;
  if (ic === 'sine') {
    return 1.0 * Math.sin(k1 * x) * Math.cos(param * k1 * t);
  }
  if (ic === 'two-mode') {
    const k2 = (2 * Math.PI) / L;
    return (
      0.8 * Math.sin(k1 * x) * Math.cos(param * k1 * t) +
      0.35 * Math.sin(k2 * x) * Math.cos(param * k2 * t)
    );
  }
  let sum = 0;
  for (let m = 1; m <= GAUSS_COEFFS_WAVE.length; m++) {
    const km = (m * Math.PI) / L;
    sum += GAUSS_COEFFS_WAVE[m - 1] * Math.sin(km * x) * Math.cos(param * km * t);
  }
  return sum;
}

/** Computes stability number: r = alpha*dt/dx^2 for heat, lambda = c*dt/dx for wave. */
export function computeStabilityNumber(mode: PdeMode, param: number, dx: number, dt: number): number {
  if (dx <= 0 || dt <= 0) return Infinity;
  return mode === 'heat' ? (param * dt) / (dx * dx) : (param * dt) / dx;
}

/** Runs explicit finite-difference solver; strictly refuses execution when stability fails. */
export function solvePdeFiniteDifference(params: {
  powerOn: boolean;
  mode: PdeMode;
  initialCondition: InitialConditionId;
  nx: number;
  dt: number;
  param: number;
  targetTime: number;
  probeX: number;
}): PdeSimulationResult | null {
  if (!params.powerOn) return null;

  const { mode, initialCondition, nx, dt, param } = params;
  const dx = ROD_LENGTH_M / nx;
  const stabilityNumber = computeStabilityNumber(mode, param, dx, dt);
  const spec = PDE_MODE_SPECS[mode];
  const stabilityLimit = spec.stabilityLimit;
  const stable = stabilityNumber <= stabilityLimit + 1e-9;

  const clampedProbeX = Math.max(dx, Math.min(ROD_LENGTH_M - dx, params.probeX));
  const probeIdx = Math.max(1, Math.min(nx - 1, Math.round(clampedProbeX / dx)));
  const probeX = probeIdx * dx;

  if (!stable) {
    const warning =
      mode === 'heat'
        ? `Unstable FTCS parameters: r = α Δt / Δx² = ${stabilityNumber.toFixed(
            3
          )} > 0.50. Reduce Δt or increase Δx (reduce N_x) so r ≤ 0.50 before running.`
        : `Unstable CFL parameters: λ = c Δt / Δx = ${stabilityNumber.toFixed(
            3
          )} > 1.00. Reduce Δt or increase Δx (reduce N_x) so λ ≤ 1.00 before running.`;

    return {
      mode,
      initialCondition,
      nx,
      dx,
      dt,
      param,
      targetTime: params.targetTime,
      actualTime: 0,
      steps: 0,
      stabilityNumber,
      stabilityLimit,
      stable: false,
      stabilityWarning: warning,
      probeX,
      uProbeNumerical: NaN,
      uProbeExact: NaN,
      maxAbsError: NaN,
      percentError: NaN,
      maxAmplitude: 0,
      profile: [],
    };
  }

  const steps = Math.max(0, Math.round(params.targetTime / dt));
  const actualTime = Number((steps * dt).toFixed(4));

  const uCurr = new Array<number>(nx + 1).fill(0);
  for (let i = 1; i < nx; i++) {
    uCurr[i] = initialProfileValue(mode, initialCondition, i * dx, ROD_LENGTH_M);
  }

  if (mode === 'heat') {
    const r = stabilityNumber;
    let curr = uCurr;
    let next = new Array<number>(nx + 1).fill(0);
    for (let n = 0; n < steps; n++) {
      next[0] = 0;
      next[nx] = 0;
      for (let i = 1; i < nx; i++) {
        next[i] = curr[i] + r * (curr[i + 1] - 2 * curr[i] + curr[i - 1]);
      }
      const tmp = curr;
      curr = next;
      next = tmp;
    }
    for (let i = 0; i <= nx; i++) uCurr[i] = curr[i];
  } else {
    // Wave equation: explicit second-order central difference with u_t(x, 0) = 0
    const lam2 = stabilityNumber * stabilityNumber;
    let uPrev = [...uCurr];
    if (steps >= 1) {
      let uNow = new Array<number>(nx + 1).fill(0);
      for (let i = 1; i < nx; i++) {
        uNow[i] = uPrev[i] + 0.5 * lam2 * (uPrev[i + 1] - 2 * uPrev[i] + uPrev[i - 1]);
      }
      let uNext = new Array<number>(nx + 1).fill(0);
      for (let n = 1; n < steps; n++) {
        uNext[0] = 0;
        uNext[nx] = 0;
        for (let i = 1; i < nx; i++) {
          uNext[i] = 2 * uNow[i] - uPrev[i] + lam2 * (uNow[i + 1] - 2 * uNow[i] + uNow[i - 1]);
        }
        const tmp = uPrev;
        uPrev = uNow;
        uNow = uNext;
        uNext = tmp;
      }
      for (let i = 0; i <= nx; i++) uCurr[i] = uNow[i];
    }
  }

  const profile: PdeProfilePoint[] = [];
  let maxAbsError = 0;
  let maxAmplitude = 0;
  for (let i = 0; i <= nx; i++) {
    const x = Number((i * dx).toFixed(4));
    const u = uCurr[i];
    const uExact = exactPdeSolution(mode, initialCondition, x, actualTime, param, ROD_LENGTH_M);
    const diff = Math.abs(u - uExact);
    if (diff > maxAbsError) maxAbsError = diff;
    if (Math.abs(u) > maxAmplitude) maxAmplitude = Math.abs(u);
    profile.push({ x, u, uExact });
  }

  const refScale = mode === 'heat' ? 100 : 1.0;
  const percentError = Number(((maxAbsError / refScale) * 100).toFixed(3));

  return {
    mode,
    initialCondition,
    nx,
    dx,
    dt,
    param,
    targetTime: params.targetTime,
    actualTime,
    steps,
    stabilityNumber,
    stabilityLimit,
    stable: true,
    stabilityWarning: null,
    probeX,
    uProbeNumerical: profile[probeIdx].u,
    uProbeExact: profile[probeIdx].uExact,
    maxAbsError,
    percentError,
    maxAmplitude,
    profile,
  };
}

export function isDuplicatePdeReading(readings: PdeReading[], time: number): boolean {
  return readings.some((r) => Math.abs(r.time - time) < 0.005);
}

export function summarizePdeReadings(readings: PdeReading[], activeSetup: PdeSetup): PdeSummary {
  const recordedSetup: PdeSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch =
    readings.length > 0 &&
    (recordedSetup.mode !== activeSetup.mode ||
      recordedSetup.initialCondition !== activeSetup.initialCondition ||
      Math.abs(recordedSetup.param - activeSetup.param) > 1e-6);

  const count = readings.length;
  const unlocked = count >= PDE_MIN_READINGS;
  const meanPercentError =
    count > 0 ? readings.reduce((sum, r) => sum + r.percentError, 0) / count : 0;
  const maxStabilityNumber =
    count > 0 ? Math.max(...readings.map((r) => r.stabilityNumber)) : 0;
  const minRecordedTime = count > 0 ? Math.min(...readings.map((r) => r.time)) : 0;
  const maxRecordedTime = count > 0 ? Math.max(...readings.map((r) => r.time)) : 0;

  const modeSpec = PDE_MODE_SPECS[recordedSetup.mode];
  const verdict = !unlocked
    ? `Record at least ${PDE_MIN_READINGS} distinct time snapshots to unlock PDE convergence and error analysis.`
    : recordedSetup.mode === 'heat'
      ? `Explicit FTCS solution for the 1D Heat Equation remained strictly stable (${modeSpec.stabilitySymbol}_max = ${maxStabilityNumber.toFixed(
          3
        )} ≤ 0.50), showing smooth exponential thermal diffusion toward steady state with mean error ${meanPercentError.toFixed(
          3
        )}%.`
      : `Explicit central-difference solution for the 1D Wave Equation satisfied the CFL condition (${modeSpec.stabilitySymbol}_max = ${maxStabilityNumber.toFixed(
          3
        )} ≤ 1.00), reproducing standing-wave oscillation with mean error ${meanPercentError.toFixed(
          3
        )}%.`;

  return {
    count,
    unlocked,
    recordedSetup,
    setupMismatch,
    meanPercentError,
    maxStabilityNumber,
    minRecordedTime,
    maxRecordedTime,
    verdict,
  };
}
