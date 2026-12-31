import test from 'node:test';
import assert from 'node:assert/strict';
import { formatAxisTickLabels, formatTickLabel } from './printGraphMath';

test('formatAxisTickLabels keeps closely spaced Flywheel y-axis ticks distinct', () => {
  const ticks = [0.0446, 0.0448, 0.045, 0.0452, 0.0454];
  const labels = formatAxisTickLabels(ticks);
  assert.deepEqual(labels, ['0.0446', '0.0448', '0.0450', '0.0452', '0.0454']);
  assert.equal(new Set(labels).size, ticks.length);
});

test('formatAxisTickLabels distinguishes tightly spaced large values like 100.1, 100.2, 100.3', () => {
  const ticks = [100.0, 100.2, 100.4, 100.6];
  const labels = formatAxisTickLabels(ticks);
  assert.deepEqual(labels, ['100.0', '100.2', '100.4', '100.6']);
  assert.equal(new Set(labels).size, ticks.length);
});

test('formatAxisTickLabels uses clean Unicode superscripts instead of raw e-notation for extreme ranges', () => {
  const smallTicks = [0, 2e-6, 4e-6, 6e-6];
  const labels = formatAxisTickLabels(smallTicks);
  assert.equal(labels[0], '0');
  assert.ok(labels.slice(1).every((l) => !/[eE][+-]?\d/.test(l)));
  assert.ok(labels.slice(1).every((l) => l.includes('×10')));
  assert.equal(new Set(labels).size, smallTicks.length);
});

test('formatAxisTickLabels renders clean integers when ticks are whole numbers', () => {
  assert.deepEqual(formatAxisTickLabels([0, 2, 4, 6, 8]), ['0', '2', '4', '6', '8']);
  assert.equal(formatTickLabel(0.0448, 0.0002), '0.0448');
});
