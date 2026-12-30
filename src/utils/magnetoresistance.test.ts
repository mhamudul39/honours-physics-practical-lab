import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MR_MIN_READINGS,
  MR_QUICK_FIELDS_T,
  MR_SAMPLES,
  analyzeMagnetoresistance,
  isDuplicateMrField,
  simulateMagnetoresistance,
  type MagnetoresistanceReading,
  type MagnetoresistanceSetup,
} from './magnetoresistance';

const BI_SETUP: MagnetoresistanceSetup = {
  sampleId: 'bismuth',
  sampleCurrentMa: 10,
};

describe('magnetoresistance physics & quadratic MR = a B^2 verification', () => {
  it('increases resistance quadratically with |B| and stays even under field reversal', () => {
    const r0 = simulateMagnetoresistance(0, 'forward', BI_SETUP);
    const rPos = simulateMagnetoresistance(0.48, 'forward', BI_SETUP);
    const rNeg = simulateMagnetoresistance(0.48, 'reversed', BI_SETUP);

    assert.ok(rPos.resistanceOhm > r0.resistanceOhm);
    assert.ok(rNeg.resistanceOhm > r0.resistanceOhm);
    assert.ok(
      Math.abs(rPos.resistanceOhm - rNeg.resistanceOhm) / r0.resistanceOhm < 0.002,
      'Expected even symmetry between +B and -B'
    );
  });

  it('recovers stated coefficient a accurately for all 3 samples and locks below 6 readings', () => {
    for (const sampleId of ['bismuth', 'insb', 'germanium'] as const) {
      const setup: MagnetoresistanceSetup = { sampleId, sampleCurrentMa: 10 };
      const spec = MR_SAMPLES[sampleId];

      const fwd: MagnetoresistanceReading[] = MR_QUICK_FIELDS_T.map((b, i) => ({
        id: `${sampleId}-f-${i}`,
        setup,
        ...simulateMagnetoresistance(b, 'forward', setup),
      }));
      const rev: MagnetoresistanceReading[] = MR_QUICK_FIELDS_T.slice(1).map((b, i) => ({
        id: `${sampleId}-r-${i}`,
        setup,
        ...simulateMagnetoresistance(b, 'reversed', setup),
      }));

      const locked = analyzeMagnetoresistance(fwd.slice(0, MR_MIN_READINGS - 1), setup);
      assert.equal(locked.ready, false);

      const full = analyzeMagnetoresistance([...fwd, ...rev], setup);
      assert.equal(full.ready, true);
      assert.equal(full.setupMismatch, false);
      assert.equal(full.hasZeroFieldReading, true);
      assert.equal(full.symmetryPairs.length, 5);
      assert.ok(full.rSquared > 0.995, `${sampleId}: expected R^2 > 0.995, got ${full.rSquared}`);
      assert.ok(
        full.percentError < 2.5,
        `${sampleId}: expected % error < 2.5%, got ${full.percentError.toFixed(2)}%`
      );
      assert.ok(
        Math.abs(full.measuredCoeffA - spec.statedCoeffA) / spec.statedCoeffA < 0.025
      );
    }
  });

  it('refuses duplicate signed field while allowing +B and -B, and flags setup mismatch', () => {
    const posRow: MagnetoresistanceReading = {
      id: 'p1',
      setup: BI_SETUP,
      ...simulateMagnetoresistance(0.36, 'forward', BI_SETUP),
    };
    assert.equal(isDuplicateMrField([posRow], 0.36), true);
    assert.equal(isDuplicateMrField([posRow], -0.36), false);

    const changedSetup: MagnetoresistanceSetup = { sampleId: 'insb', sampleCurrentMa: 10 };
    const summary = analyzeMagnetoresistance([posRow], changedSetup);
    assert.equal(summary.setupMismatch, true);
    assert.deepEqual(summary.recordedSetup, BI_SETUP);
  });
});
