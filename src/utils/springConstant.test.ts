import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPRING_SAMPLES,
  buildSpringReading,
  computeSimulatedTime20Sec,
  computeSpringSummary,
  computeStaticExtensionCm,
  computeTruePeriodSec,
  validateSpringReading,
} from './springConstant';

test('computeTruePeriodSec obeys T^2 = (4 pi^2 / k)(m + m_eff)', () => {
  const spec = SPRING_SAMPLES['spring-a'];
  const T = computeTruePeriodSec('spring-a', 150);
  const expectedTSq = ((4 * Math.PI * Math.PI) / spec.trueK) * ((150 + spec.trueEffectiveMassG) / 1000);
  assert.ok(Math.abs(T * T - expectedTSq) < 1e-10);
  assert.ok(computeStaticExtensionCm('spring-a', 150) > 5);
});

test('validateSpringReading blocks untimed load, active timer, and duplicate mass', () => {
  const untimed = validateSpringReading({
    springId: 'spring-a',
    massG: 100,
    timed20Sec: null,
    isTiming: false,
    existingReadings: [],
  });
  assert.equal(untimed.canRecord, false);
  assert.match(untimed.reason ?? '', /time 20 complete oscillations/i);

  const running = validateSpringReading({
    springId: 'spring-a',
    massG: 100,
    timed20Sec: 8.8,
    isTiming: true,
    existingReadings: [],
  });
  assert.equal(running.canRecord, false);

  const existing = [
    buildSpringReading({
      id: 'sp-1',
      seq: 1,
      springId: 'spring-a',
      massG: 100,
      time20Sec: computeSimulatedTime20Sec('spring-a', 100),
    }),
  ];
  const dup = validateSpringReading({
    springId: 'spring-a',
    massG: 100,
    timed20Sec: computeSimulatedTime20Sec('spring-a', 100),
    isTiming: false,
    existingReadings: existing,
  });
  assert.equal(dup.canRecord, false);
  assert.match(dup.reason ?? '', /already recorded/i);
});

test('computeSpringSummary locks below 3 distinct masses and recovers k and m_eff accurately', () => {
  for (const springId of ['spring-a', 'spring-b'] as const) {
    const spec = SPRING_SAMPLES[springId];
    const readings = [50, 150, 250, 300].map((massG, idx) =>
      buildSpringReading({
        id: `sp-${springId}-${massG}`,
        seq: idx + 1,
        springId,
        massG,
        time20Sec: computeSimulatedTime20Sec(springId, massG),
      })
    );

    const locked = computeSpringSummary({
      readings: readings.slice(0, 2),
      springId,
    });
    assert.equal(locked.unlocked, false);
    assert.equal(locked.measuredK, null);
    assert.equal(locked.measuredEffectiveMassG, null);

    const unlocked = computeSpringSummary({
      readings,
      springId,
    });
    assert.equal(unlocked.unlocked, true);
    assert.ok(unlocked.measuredK !== null);
    assert.ok(unlocked.measuredEffectiveMassG !== null);
    assert.ok(Math.abs(unlocked.measuredK - spec.trueK) / spec.trueK < 0.02);
    assert.ok(
      Math.abs(unlocked.measuredEffectiveMassG - spec.trueEffectiveMassG) < 2.0
    );
  }
});
