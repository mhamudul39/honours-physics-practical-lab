import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PE_FILTERS,
  PeReading,
  computePeLiveState,
  computePeSummary,
  createPeReading,
  validatePeReading,
} from './photoelectricEffect';

test('Photoelectric effect enforces power OFF, exact cutoff window, intensity invariance, and mismatch', () => {
  const off = computePeLiveState({
    powerOn: false,
    cathodeId: 'tube-a',
    wavelengthNm: 436,
    retardingVoltageV: 0,
    intensityPct: 100,
  });
  assert.equal(off.photocurrentUa, 0);
  assert.equal(validatePeReading(off, []).ok, false);

  // Flowing current cannot be recorded yet
  const flowing100 = computePeLiveState({
    powerOn: true,
    cathodeId: 'tube-a',
    wavelengthNm: 436,
    retardingVoltageV: 0.4,
    intensityPct: 100,
  });
  const flowing50 = computePeLiveState({
    powerOn: true,
    cathodeId: 'tube-a',
    wavelengthNm: 436,
    retardingVoltageV: 0.4,
    intensityPct: 50,
  });
  assert.ok(flowing100.photocurrentUa > flowing50.photocurrentUa);
  assert.equal(validatePeReading(flowing100, []).ok, false);

  // Over-retarded voltage rejected
  const over = computePeLiveState({
    powerOn: true,
    cathodeId: 'tube-a',
    wavelengthNm: 436,
    retardingVoltageV: 1.8,
    intensityPct: 100,
  });
  assert.equal(over.cutoffState, 'over-retarded');
  assert.equal(validatePeReading(over, []).ok, false);

  // Exact cutoff at V0 = 0.90 V works regardless of intensity (50% vs 100%)
  const cutoff100 = computePeLiveState({
    powerOn: true,
    cathodeId: 'tube-a',
    wavelengthNm: 436,
    retardingVoltageV: 0.9,
    intensityPct: 100,
  });
  const cutoff50 = computePeLiveState({
    powerOn: true,
    cathodeId: 'tube-a',
    wavelengthNm: 436,
    retardingVoltageV: 0.9,
    intensityPct: 50,
  });
  assert.equal(cutoff100.cutoffState, 'exact-cutoff');
  assert.equal(cutoff50.cutoffState, 'exact-cutoff');
  assert.equal(validatePeReading(cutoff100, []).ok, true);

  const row = createPeReading(cutoff100);
  // Duplicate wavelength refused
  assert.equal(validatePeReading(cutoff100, [row]).ok, false);
  // Cathode mismatch locks summary
  const mismatch = computePeSummary([row], 'tube-b');
  assert.equal(mismatch.setupMismatch, true);
  assert.equal(mismatch.isUnlocked, false);
});

test('Photoelectric effect recovers Planck constant h and work function φ accurately for both cathodes', () => {
  for (const cathodeId of ['tube-a', 'tube-b'] as const) {
    const readings: PeReading[] = [];
    for (const f of PE_FILTERS) {
      // Sweep V in 0.01 V steps to find exact first zero-current voltage
      let foundV = 0;
      for (let mv = 0; mv <= 200; mv++) {
        const v = mv / 100;
        const st = computePeLiveState({
          powerOn: true,
          cathodeId,
          wavelengthNm: f.wavelengthNm,
          retardingVoltageV: v,
          intensityPct: 100,
        });
        if (st.cutoffState === 'exact-cutoff') {
          foundV = v;
          break;
        }
      }
      const exactLive = computePeLiveState({
        powerOn: true,
        cathodeId,
        wavelengthNm: f.wavelengthNm,
        retardingVoltageV: foundV,
        intensityPct: 100,
      });
      assert.equal(validatePeReading(exactLive, readings).ok, true);
      readings.push(createPeReading(exactLive));
    }

    const summary = computePeSummary(readings, cathodeId);
    assert.equal(summary.isUnlocked, true, `${cathodeId} should unlock`);
    assert.ok(summary.planckErrorPct !== null && summary.planckErrorPct < 2.5, `h error ${summary.planckErrorPct}%`);
    assert.ok(
      summary.workFunctionErrorPct !== null && summary.workFunctionErrorPct < 3.5,
      `phi error ${summary.workFunctionErrorPct}%`
    );
    assert.ok((summary.linearR2 ?? 0) > 0.998);
  }
});
