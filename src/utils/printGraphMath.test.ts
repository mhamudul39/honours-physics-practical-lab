import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAxisBounds,
  formatTickLabel,
  mapValueToCoord,
} from './printGraphMath';

test('computeAxisBounds returns sensible fallback bounds when empty', () => {
  const bounds = computeAxisBounds([]);
  assert.equal(bounds.min, 0);
  assert.equal(bounds.max, 10);
  assert.ok(bounds.ticks.length >= 3);
});

test('computeAxisBounds handles single-point and multi-point data cleanly', () => {
  const single = computeAxisBounds([50]);
  assert.ok(single.min < 50 && single.max > 50);
  assert.ok(single.ticks.length >= 2);

  const multi = computeAxisBounds([22.5, 45.2, 68.4]);
  assert.ok(multi.min <= 22.5);
  assert.ok(multi.max >= 68.4);
  assert.ok(multi.ticks.length >= 3);
});

test('computeAxisBounds respects explicit domain overrides', () => {
  const bounds = computeAxisBounds([45], [0, 100], 5);
  assert.equal(bounds.min, 0);
  assert.equal(bounds.max, 100);
  assert.ok(bounds.ticks.includes(0) && bounds.ticks.includes(100));
});

test('mapValueToCoord maps domain linearly to SVG pixel coordinates', () => {
  assert.equal(mapValueToCoord(0, 0, 100, 60, 660), 60);
  assert.equal(mapValueToCoord(50, 0, 100, 60, 660), 360);
  assert.equal(mapValueToCoord(100, 0, 100, 60, 660), 660);
  // Inverted Y-axis
  assert.equal(mapValueToCoord(0, 0, 50, 230, 30), 230);
  assert.equal(mapValueToCoord(50, 0, 50, 230, 30), 30);
});

test('formatTickLabel formats integers, decimals, and scientific numbers cleanly', () => {
  assert.equal(formatTickLabel(0), '0');
  assert.equal(formatTickLabel(50), '50');
  assert.equal(formatTickLabel(1.25), '1.25');
  assert.equal(formatTickLabel(0.0002), '2.0e-4');
});
