import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeStabilityNumber,
  isDuplicatePdeReading,
  solvePdeFiniteDifference,
  summarizePdeReadings,
  type PdeReading,
} from './heatWaveEquation';

describe('heatWaveEquation finite-difference engine', () => {
  it('returns null when workstation power is OFF', () => {
    const res = solvePdeFiniteDifference({
      powerOn: false,
      mode: 'heat',
      initialCondition: 'sine',
      nx: 20,
      dt: 0.05,
      param: 0.01,
      targetTime: 2.0,
      probeX: 0.5,
    });
    assert.equal(res, null);
  });

  it('refuses heat equation execution when r = alpha*dt/dx^2 > 0.5', () => {
    const r = computeStabilityNumber('heat', 0.01, 0.05, 0.15);
    assert.ok(r > 0.5);
    const res = solvePdeFiniteDifference({
      powerOn: true,
      mode: 'heat',
      initialCondition: 'sine',
      nx: 20,
      dt: 0.15,
      param: 0.01,
      targetTime: 2.0,
      probeX: 0.5,
    });
    assert.ok(res);
    assert.equal(res.stable, false);
    assert.ok(res.stabilityWarning && res.stabilityWarning.includes('0.50'));
    assert.equal(res.profile.length, 0);
  });

  it('refuses wave equation execution when CFL lambda = c*dt/dx > 1.0', () => {
    const lam = computeStabilityNumber('wave', 1.0, 0.05, 0.06);
    assert.ok(lam > 1.0);
    const res = solvePdeFiniteDifference({
      powerOn: true,
      mode: 'wave',
      initialCondition: 'sine',
      nx: 20,
      dt: 0.06,
      param: 1.0,
      targetTime: 0.5,
      probeX: 0.5,
    });
    assert.ok(res);
    assert.equal(res.stable, false);
    assert.ok(res.stabilityWarning && res.stabilityWarning.includes('1.00'));
  });

  it('solves 1D heat equation accurately and shows exponential cooling over time', () => {
    const t0 = solvePdeFiniteDifference({
      powerOn: true,
      mode: 'heat',
      initialCondition: 'sine',
      nx: 20,
      dt: 0.05,
      param: 0.01,
      targetTime: 0.0,
      probeX: 0.5,
    });
    const t5 = solvePdeFiniteDifference({
      powerOn: true,
      mode: 'heat',
      initialCondition: 'sine',
      nx: 20,
      dt: 0.05,
      param: 0.01,
      targetTime: 5.0,
      probeX: 0.5,
    });
    assert.ok(t0 && t5 && t0.stable && t5.stable);
    assert.ok(Math.abs(t0.uProbeNumerical - 100) < 1e-6);
    assert.ok(t5.uProbeNumerical < t0.uProbeNumerical);
    assert.ok(t5.percentError < 1.0);
  });

  it('solves 1D wave equation with clean standing-wave inversion at half period T/2 = L/c', () => {
    // Period T = 2L/c = 2.0 s -> at t = 1.0 s, cos(pi*1) = -1, so midpoint is -1.0 cm
    const halfPeriod = solvePdeFiniteDifference({
      powerOn: true,
      mode: 'wave',
      initialCondition: 'sine',
      nx: 20,
      dt: 0.025,
      param: 1.0,
      targetTime: 1.0,
      probeX: 0.5,
    });
    assert.ok(halfPeriod && halfPeriod.stable);
    assert.ok(Math.abs(halfPeriod.uProbeNumerical + 1.0) < 0.03);
    assert.ok(halfPeriod.percentError < 2.0);
  });

  it('detects duplicate times, unlocks at >= 3 readings, and flags setup mismatch', () => {
    const times = [0.0, 2.0, 5.0];
    const setup = { mode: 'heat' as const, initialCondition: 'sine' as const, param: 0.01 };
    const readings: PdeReading[] = times.map((t, idx) => {
      const sim = solvePdeFiniteDifference({
        powerOn: true,
        mode: 'heat',
        initialCondition: 'sine',
        nx: 20,
        dt: 0.05,
        param: 0.01,
        targetTime: t,
        probeX: 0.5,
      })!;
      return {
        id: `pde-${idx}`,
        time: sim.actualTime,
        nx: sim.nx,
        dx: sim.dx,
        dt: sim.dt,
        stabilityNumber: sim.stabilityNumber,
        probeX: sim.probeX,
        uProbeNumerical: sim.uProbeNumerical,
        uProbeExact: sim.uProbeExact,
        percentError: sim.percentError,
        maxAmplitude: sim.maxAmplitude,
        profile: sim.profile,
        setup,
      };
    });

    assert.equal(isDuplicatePdeReading(readings, 2.0), true);
    assert.equal(isDuplicatePdeReading(readings, 8.0), false);

    const locked = summarizePdeReadings(readings.slice(0, 2), setup);
    assert.equal(locked.unlocked, false);

    const unlocked = summarizePdeReadings(readings, setup);
    assert.equal(unlocked.unlocked, true);
    assert.equal(unlocked.setupMismatch, false);

    const mismatched = summarizePdeReadings(readings, {
      mode: 'wave',
      initialCondition: 'sine',
      param: 1.0,
    });
    assert.equal(mismatched.setupMismatch, true);
    assert.equal(mismatched.recordedSetup.mode, 'heat');
  });
});
