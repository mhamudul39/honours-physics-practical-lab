// Pure physics & regression utilities for Four-Probe Resistivity and Band Gap of Germanium.
// Models an intrinsic Germanium crystal slice inside a PID-controlled heating chamber
// with four collinear, equally spaced spring-loaded probes (Valdes finite-thickness model).

export const GE_ACCEPTED_BAND_GAP_EV = 0.66;
export const GE_TRUE_BAND_GAP_EV = 0.662;
export const BOLTZMANN_EV_PER_K = 8.617333e-5;
export const GE_ROOM_TEMP_C = 25;
export const GE_ROOM_TEMP_K = 298.15;
export const GE_ROOM_RESISTIVITY_OHM_CM = 46.0;

export const GE_MIN_TEMP_C = 25;
export const GE_MAX_TEMP_C = 150;
export const GE_MIN_READINGS = 5;

export const PROBE_SPACING_PRESETS_CM = [0.15, 0.2, 0.25] as const;
export const WAFER_THICKNESS_PRESETS_CM = [0.05, 0.1, 0.2] as const;
export const CURRENT_PRESETS_MA = [1.0, 2.0, 3.0, 5.0] as const;
export const QUICK_TEMP_STEPS_C = [25, 45, 65, 85, 105, 125, 145] as const;

export interface GeFourProbeSetup {
  /** Probe spacing s in cm */
  probeSpacingCm: number;
  /** Crystal wafer thickness W in cm */
  thicknessCm: number;
  /** Constant outer-probe current I in mA */
  currentMa: number;
}

export interface GeFourProbeMeasurement {
  tempC: number;
  tempK: number;
  invTemp1000: number; // 1000 / T in K^-1
  currentMa: number;
  voltageMv: number;
  rho0OhmCm: number; // Uncorrected 2πs(V/I)
  g7Factor: number; // Valdes G_7(W/s)
  rhoOhmCm: number; // Corrected resistivity ρ = ρ_0 / G_7(W/s)
  sigmaSPerCm: number; // Conductivity σ = 1 / ρ
  lnSigma: number;
}

export interface GeFourProbeReading extends GeFourProbeMeasurement {
  id: string;
  setup: GeFourProbeSetup;
}

export interface GeRegressionSummary {
  count: number;
  ready: boolean;
  setupMismatch: boolean;
  recordedSetup: GeFourProbeSetup;
  slopeK: number; // d(ln σ) / d(1000/T) in K (negative)
  intercept: number;
  rSquared: number;
  bandGapEv: number;
  acceptedBandGapEv: number;
  percentError: number;
  roomTempRhoOhmCm: number;
  minTempC: number;
  maxTempC: number;
  minRhoOhmCm: number;
  maxRhoOhmCm: number;
  xMean: number;
  yMean: number;
  sxx: number;
  sxy: number;
}

/**
 * Computes Valdes (1954) finite-thickness correction divisor G_7(W/s)
 * for four collinear equally spaced probes on a wafer of thickness W
 * resting on a non-conducting (insulating mica) bottom surface:
 *   G_7(W/s) = 1 + 4 * sum_{n=1}^{N} [ 1/sqrt(1 + (2nW/s)^2) - 1/sqrt(4 + (2nW/s)^2) ]
 * Approaches (2s/W) ln(2) for thin slices (W/s << 1) and 1 for semi-infinite blocks (W/s >> 1).
 */
export function computeValdesG7(thicknessCm: number, probeSpacingCm: number): number {
  const ratio = thicknessCm / probeSpacingCm;
  if (ratio <= 0.05) {
    return (2 / ratio) * Math.LN2;
  }
  let sum = 0;
  for (let n = 1; n <= 160; n += 1) {
    const u = 2 * n * ratio;
    const u2 = u * u;
    sum += 1 / Math.sqrt(1 + u2) - 1 / Math.sqrt(4 + u2);
  }
  return 1 + 4 * sum;
}

/**
 * Ideal intrinsic Germanium resistivity ρ(T) in Ω·cm from Arrhenius conduction:
 *   ρ(T) = ρ(T_room) * exp( (E_g / (2 k_B)) * (1/T - 1/T_room) )
 */
export function computeIdealGeResistivityOhmCm(tempC: number): number {
  const tempK = tempC + 273.15;
  const exponent =
    (GE_TRUE_BAND_GAP_EV / (2 * BOLTZMANN_EV_PER_K)) * (1 / tempK - 1 / GE_ROOM_TEMP_K);
  return GE_ROOM_RESISTIVITY_OHM_CM * Math.exp(exponent);
}

/**
 * Simulates the four-probe inner-probe voltage V (mV) and derived resistivity/conductivity
 * for a Germanium crystal at oven temperature tempC with deterministic ±0.45% instrument noise.
 */
export function simulateGeFourProbe(
  tempC: number,
  setup: GeFourProbeSetup
): GeFourProbeMeasurement {
  const clampedTempC = Math.max(GE_MIN_TEMP_C, Math.min(GE_MAX_TEMP_C, tempC));
  const tempK = clampedTempC + 273.15;
  const invTemp1000 = 1000 / tempK;

  const g7Factor = computeValdesG7(setup.thicknessCm, setup.probeSpacingCm);
  const idealRho = computeIdealGeResistivityOhmCm(clampedTempC);
  const idealRho0 = idealRho * g7Factor;
  // Since V/I in Ω = V_mV / I_mA and ρ_0 = 2π s (V/I), V_mV = I_mA * ρ_0 / (2π s)
  const idealVoltageMv = (setup.currentMa * idealRho0) / (2 * Math.PI * setup.probeSpacingCm);

  // Subtle reproducible experimental jitter (±0.45%)
  const jitter =
    1 +
    0.0045 *
      Math.sin(clampedTempC * 0.73 + setup.probeSpacingCm * 19 + setup.thicknessCm * 43);
  const voltageMv = Number((idealVoltageMv * jitter).toFixed(2));

  // Recompute observables strictly from the displayed/recorded V and I
  const rho0OhmCm = 2 * Math.PI * setup.probeSpacingCm * (voltageMv / setup.currentMa);
  const rhoOhmCm = rho0OhmCm / g7Factor;
  const sigmaSPerCm = 1 / rhoOhmCm;
  const lnSigma = Math.log(sigmaSPerCm);

  return {
    tempC: Number(clampedTempC.toFixed(1)),
    tempK: Number(tempK.toFixed(2)),
    invTemp1000,
    currentMa: setup.currentMa,
    voltageMv,
    rho0OhmCm,
    g7Factor,
    rhoOhmCm,
    sigmaSPerCm,
    lnSigma,
  };
}

export function isSameGeSetup(a: GeFourProbeSetup, b: GeFourProbeSetup): boolean {
  return (
    Math.abs(a.probeSpacingCm - b.probeSpacingCm) < 1e-6 &&
    Math.abs(a.thicknessCm - b.thicknessCm) < 1e-6 &&
    Math.abs(a.currentMa - b.currentMa) < 1e-6
  );
}

/**
 * Refuses duplicate temperature readings within ±1.0 °C so every point adds distinct
 * Arrhenius coverage.
 */
export function isDuplicateGeTemp(readings: GeFourProbeReading[], tempC: number): boolean {
  return readings.some((r) => Math.abs(r.tempC - tempC) < 1.0);
}

/**
 * Performs ordinary least-squares regression of y = ln(σ) against x = 1000/T (K^-1)
 * on the recorded temperature series and computes the Germanium band gap E_g (eV).
 */
export function analyzeGeBandGap(
  readings: GeFourProbeReading[],
  activeSetup: GeFourProbeSetup
): GeRegressionSummary {
  const recordedSetup = readings.length > 0 ? readings[0].setup : activeSetup;
  const setupMismatch = readings.length > 0 && !isSameGeSetup(recordedSetup, activeSetup);
  const count = readings.length;

  if (count === 0) {
    return {
      count: 0,
      ready: false,
      setupMismatch: false,
      recordedSetup: activeSetup,
      slopeK: 0,
      intercept: 0,
      rSquared: 0,
      bandGapEv: 0,
      acceptedBandGapEv: GE_ACCEPTED_BAND_GAP_EV,
      percentError: 0,
      roomTempRhoOhmCm: 0,
      minTempC: 0,
      maxTempC: 0,
      minRhoOhmCm: 0,
      maxRhoOhmCm: 0,
      xMean: 0,
      yMean: 0,
      sxx: 0,
      sxy: 0,
    };
  }

  const xMean = readings.reduce((acc, r) => acc + r.invTemp1000, 0) / count;
  const yMean = readings.reduce((acc, r) => acc + r.lnSigma, 0) / count;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const r of readings) {
    const dx = r.invTemp1000 - xMean;
    const dy = r.lnSigma - yMean;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  const slopeK = sxx > 1e-12 ? sxy / sxx : 0;
  const intercept = yMean - slopeK * xMean;
  const rSquared = sxx > 1e-12 && syy > 1e-12 ? (sxy * sxy) / (sxx * syy) : 0;

  // Since ln(σ) = ln(σ_0) - (E_g / (2000 k_B)) * (1000/T), E_g = -2000 * k_B * slopeK
  const bandGapEv = slopeK < 0 ? -2000 * BOLTZMANN_EV_PER_K * slopeK : 0;
  const percentError =
    bandGapEv > 0
      ? (Math.abs(bandGapEv - GE_ACCEPTED_BAND_GAP_EV) / GE_ACCEPTED_BAND_GAP_EV) * 100
      : 0;

  // Room-temperature resistivity from recorded ~25 °C reading or evaluated from fit at 298.15 K
  const nearRoom = readings.find((r) => Math.abs(r.tempC - GE_ROOM_TEMP_C) <= 2.5);
  const fittedLnSigmaRoom = intercept + slopeK * (1000 / GE_ROOM_TEMP_K);
  const roomTempRhoOhmCm = nearRoom
    ? nearRoom.rhoOhmCm
    : fittedLnSigmaRoom !== 0 && count >= 2
      ? 1 / Math.exp(fittedLnSigmaRoom)
      : readings[0].rhoOhmCm;

  const temps = readings.map((r) => r.tempC);
  const rhos = readings.map((r) => r.rhoOhmCm);
  const ready = count >= GE_MIN_READINGS && sxx > 1e-6 && bandGapEv > 0;

  return {
    count,
    ready,
    setupMismatch,
    recordedSetup,
    slopeK,
    intercept,
    rSquared,
    bandGapEv,
    acceptedBandGapEv: GE_ACCEPTED_BAND_GAP_EV,
    percentError,
    roomTempRhoOhmCm,
    minTempC: Math.min(...temps),
    maxTempC: Math.max(...temps),
    minRhoOhmCm: Math.min(...rhos),
    maxRhoOhmCm: Math.max(...rhos),
    xMean,
    yMean,
    sxx,
    sxy,
  };
}
