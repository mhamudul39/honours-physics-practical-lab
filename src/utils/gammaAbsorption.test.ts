import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GABS_MATERIALS,
  GabsReading,
  computeGabsLiveState,
  computeGabsSummary,
  createGabsReading,
  validateGabsReading,
} from './gammaAbsorption';

test('Gamma absorption enforces EHT OFF, duplicate thickness rejection, and setup mismatch', () => {
  const off = computeGabsLiveState({
    hvOn: false,
    materialId: 'lead',
    sourceIn: false,
    thicknessCm: 0,
    gateTimeS: 60,
  });
  assert.equal(off.counts, 0);
  assert.equal(validateGabsReading(off, []).ok, false);

  const bgLive = computeGabsLiveState({
    hvOn: true,
    materialId: 'lead',
    sourceIn: false,
    thicknessCm: 0,
    gateTimeS: 60,
  });
  const bgRow = createGabsReading(bgLive);

  const x0Live = computeGabsLiveState({
    hvOn: true,
    materialId: 'lead',
    sourceIn: true,
    thicknessCm: 0.4,
    gateTimeS: 60,
  });
  const x0Row = createGabsReading(x0Live);

  // Duplicate thickness rejected
  assert.equal(validateGabsReading(x0Live, [bgRow, x0Row]).ok, false);

  // Material mismatch detected and locks summary
  const mismatchSummary = computeGabsSummary([bgRow, x0Row], 'copper', 60);
  assert.equal(mismatchSummary.setupMismatch, true);
  assert.equal(mismatchSummary.isUnlocked, false);
});

test('Gamma absorption recovers accurate linear attenuation coefficient μ and HVL for Lead & Copper', () => {
  for (const matId of ['lead', 'copper', 'aluminum'] as const) {
    const spec = GABS_MATERIALS[matId];
    const readings: GabsReading[] = [];

    // 1 Background reading
    readings.push(
      createGabsReading(
        computeGabsLiveState({
          hvOn: true,
          materialId: matId,
          sourceIn: false,
          thicknessCm: 0,
          gateTimeS: 60,
        })
      )
    );

    // 6 absorber thickness readings
    for (const x of spec.thicknessPresetsCm.slice(0, 6)) {
      readings.push(
        createGabsReading(
          computeGabsLiveState({
            hvOn: true,
            materialId: matId,
            sourceIn: true,
            thicknessCm: x,
            gateTimeS: 60,
          })
        )
      );
    }

    const summary = computeGabsSummary(readings, matId, 60);
    assert.equal(summary.isUnlocked, true, `${matId} should unlock`);
    assert.ok(summary.measuredMuPerCm !== null && summary.muErrorPct !== null);
    assert.ok(summary.muErrorPct! < 3, `${matId} μ error should be < 3%, got ${summary.muErrorPct}%`);
    assert.ok(summary.hvlErrorPct! < 3, `${matId} HVL error should be < 3%, got ${summary.hvlErrorPct}%`);
    assert.ok((summary.linearR2 ?? 0) > 0.995, `${matId} R² should exceed 0.995`);
  }
});
