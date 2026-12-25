export interface SpectrometerChallenge {
  id: string;
  label: string;
  trueDeg: number;
  trueMin: number;
  /** True angle in decimal degrees */
  trueAngleDeg: number;
  /** Main scale reading immediately below or equal to trueAngleDeg (step 0.5 deg) */
  msrDeg: number;
  /** Vernier scale coincidence division (0..29), where 1 div = 1 arcmin */
  vsrDiv: number;
}

export interface SpectrometerAlignmentState {
  lampOn: boolean;
  eyepieceFocus: number; // target 50
  telescopeFocus: number; // target 65
  collimatorFocus: number; // target 55
  levelX: number; // -10..+10, target 0
  levelY: number; // -10..+10, target 0
  blurPx: number;
  focusSharpnessPct: number;
  opticalAligned: boolean;
  tableLevelled: boolean;
  readyToMeasure: boolean;
}

export interface SpectrometerAngleReading {
  id: number;
  challengeId: string;
  challengeLabel: string;
  studentDeg: number;
  studentMin: number;
  studentAngleDeg: number;
  trueDeg: number;
  trueMin: number;
  trueAngleDeg: number;
  errorArcmin: number;
  withinTolerance: boolean;
}

export interface SpectrometerValidation {
  allowed: boolean;
  reason?: string;
}

export interface SpectrometerSummary {
  readingsCount: number;
  distinctAngleCount: number;
  unlocked: boolean;
  meanAbsErrorArcmin: number | null;
  maxErrorArcmin: number | null;
  accuracyPct: number | null;
  percentErrorAngle: number | null;
}

/** Standard spectrometer least count: 30 vernier div = 29 main scale div (each 0.5 deg = 30') -> VC = 1' */
export const SPECTROMETER_VC_ARCMIN = 1;
export const SPECTROMETER_VC_DEG = 1 / 60;
export const SPECTROMETER_MSD_ARCMIN = 30;
export const MIN_SPECTROMETER_ANGLES = 3;

export const FOCUS_TARGETS = {
  eyepiece: 50,
  telescope: 65,
  collimator: 55,
  tolerance: 6,
} as const;

export const LEVEL_TOLERANCE = 1;

function makeChallenge(id: string, label: string, trueDeg: number, trueMin: number): SpectrometerChallenge {
  const trueAngleDeg = Number((trueDeg + trueMin / 60).toFixed(4));
  const halfStep = trueMin >= 30 ? 0.5 : 0;
  const msrDeg = trueDeg + halfStep;
  const vsrDiv = trueMin >= 30 ? trueMin - 30 : trueMin;
  return {
    id,
    label,
    trueDeg,
    trueMin,
    trueAngleDeg,
    msrDeg,
    vsrDiv,
  };
}

export const SPECTROMETER_CHALLENGES: SpectrometerChallenge[] = [
  makeChallenge('angle-1', 'Practice Angle #1', 42, 18),
  makeChallenge('angle-2', 'Practice Angle #2', 78, 44),
  makeChallenge('angle-3', 'Practice Angle #3', 126, 12),
  makeChallenge('angle-4', 'Practice Angle #4', 164, 37),
  makeChallenge('angle-5', 'Practice Angle #5', 215, 51),
];

export function formatDegMin(deg: number, min: number): string {
  const m = Math.round(min);
  const padded = m < 10 ? `0${m}` : `${m}`;
  return `${Math.floor(deg)}° ${padded}'`;
}

export function formatDecimalToDegMin(angleDeg: number): string {
  const totalMin = Math.round(angleDeg * 60);
  const deg = Math.floor(totalMin / 60);
  const min = Math.abs(totalMin % 60);
  return formatDegMin(deg, min);
}

export function evaluateSpectrometerAlignment(params: {
  lampOn: boolean;
  eyepieceFocus: number;
  telescopeFocus: number;
  collimatorFocus: number;
  levelX: number;
  levelY: number;
}): SpectrometerAlignmentState {
  const { lampOn, eyepieceFocus, telescopeFocus, collimatorFocus, levelX, levelY } = params;
  const eErr = Math.abs(eyepieceFocus - FOCUS_TARGETS.eyepiece);
  const tErr = Math.abs(telescopeFocus - FOCUS_TARGETS.telescope);
  const cErr = Math.abs(collimatorFocus - FOCUS_TARGETS.collimator);

  const avgErr = (eErr + tErr + cErr) / 3;
  const focusSharpnessPct = Math.max(0, Math.min(100, Math.round(100 - avgErr * 2.2)));
  const blurPx = Number(((avgErr / 40) * 6).toFixed(2));

  const opticalAligned =
    eErr <= FOCUS_TARGETS.tolerance &&
    tErr <= FOCUS_TARGETS.tolerance &&
    cErr <= FOCUS_TARGETS.tolerance;
  const tableLevelled =
    Math.abs(levelX) <= LEVEL_TOLERANCE && Math.abs(levelY) <= LEVEL_TOLERANCE;
  const readyToMeasure = lampOn && opticalAligned && tableLevelled;

  return {
    lampOn,
    eyepieceFocus,
    telescopeFocus,
    collimatorFocus,
    levelX,
    levelY,
    blurPx,
    focusSharpnessPct,
    opticalAligned,
    tableLevelled,
    readyToMeasure,
  };
}

export function checkVernierInput(
  challenge: SpectrometerChallenge,
  studentDeg: number,
  studentMin: number
): {
  validInput: boolean;
  reason?: string;
  studentAngleDeg: number;
  errorArcmin: number;
  withinTolerance: boolean;
} {
  if (
    !Number.isFinite(studentDeg) ||
    !Number.isFinite(studentMin) ||
    studentDeg < 0 ||
    studentDeg >= 360 ||
    studentMin < 0 ||
    studentMin >= 60
  ) {
    return {
      validInput: false,
      reason: 'Enter valid degrees (0–359) and minutes (0–59) before checking.',
      studentAngleDeg: 0,
      errorArcmin: 0,
      withinTolerance: false,
    };
  }

  const totalStudentMin = studentDeg * 60 + studentMin;
  const totalTrueMin = challenge.trueDeg * 60 + challenge.trueMin;
  const errorArcmin = Math.round(totalStudentMin - totalTrueMin);
  const withinTolerance = Math.abs(errorArcmin) <= 2;

  return {
    validInput: true,
    studentAngleDeg: Number((totalStudentMin / 60).toFixed(4)),
    errorArcmin,
    withinTolerance,
  };
}

export function validateSpectrometerRecord(params: {
  alignment: SpectrometerAlignmentState;
  challenge: SpectrometerChallenge;
  checked: boolean;
  existingReadings: SpectrometerAngleReading[];
}): SpectrometerValidation {
  const { alignment, challenge, checked, existingReadings } = params;
  if (!alignment.lampOn) {
    return {
      allowed: false,
      reason: 'Switch the spectrometer light source lamp ON before checking or recording angles.',
    };
  }
  if (!alignment.opticalAligned) {
    return {
      allowed: false,
      reason: 'Focus the eyepiece crosswire, telescope, and collimator until the slit image is sharp.',
    };
  }
  if (!alignment.tableLevelled) {
    return {
      allowed: false,
      reason: 'Level the prism table using the X and Y levelling screws until the spirit bubble is centered.',
    };
  }
  if (!checked) {
    return {
      allowed: false,
      reason: 'Read the vernier scale and click "Check Angle Reading" first to reveal and verify the reading.',
    };
  }
  const duplicate = existingReadings.some((r) => r.challengeId === challenge.id);
  if (duplicate) {
    return {
      allowed: false,
      reason: `Duplicate reading refused: ${challenge.label} is already recorded. Select a different practice angle.`,
    };
  }
  return { allowed: true };
}

export function computeSpectrometerSummary(
  readings: SpectrometerAngleReading[]
): SpectrometerSummary {
  const distinctIds = new Set(readings.map((r) => r.challengeId));
  const distinctAngleCount = distinctIds.size;
  const unlocked = distinctAngleCount >= MIN_SPECTROMETER_ANGLES;

  if (!unlocked) {
    return {
      readingsCount: readings.length,
      distinctAngleCount,
      unlocked: false,
      meanAbsErrorArcmin: null,
      maxErrorArcmin: null,
      accuracyPct: null,
      percentErrorAngle: null,
    };
  }

  const absErrors = readings.map((r) => Math.abs(r.errorArcmin));
  const meanAbsErrorArcmin =
    absErrors.reduce((acc, v) => acc + v, 0) / Math.max(1, absErrors.length);
  const maxErrorArcmin = Math.max(...absErrors);
  const withinCount = readings.filter((r) => r.withinTolerance).length;
  const accuracyPct = (withinCount / Math.max(1, readings.length)) * 100;

  const relErrors = readings.map(
    (r) => (Math.abs(r.studentAngleDeg - r.trueAngleDeg) / Math.max(1, r.trueAngleDeg)) * 100
  );
  const percentErrorAngle =
    relErrors.reduce((acc, v) => acc + v, 0) / Math.max(1, relErrors.length);

  return {
    readingsCount: readings.length,
    distinctAngleCount,
    unlocked: true,
    meanAbsErrorArcmin: Number(meanAbsErrorArcmin.toFixed(2)),
    maxErrorArcmin: Number(maxErrorArcmin.toFixed(1)),
    accuracyPct: Number(accuracyPct.toFixed(1)),
    percentErrorAngle: Number(percentErrorAngle.toFixed(3)),
  };
}
