import test from 'node:test';
import assert from 'node:assert/strict';
import { getCalendarDayNumber, selectDailyFeaturedExperiment } from './dailyLab';

test('selectDailyFeaturedExperiment returns null for empty list', () => {
  assert.equal(selectDailyFeaturedExperiment([]), null);
});

test('selectDailyFeaturedExperiment stays stable within a day and rotates across consecutive days', () => {
  const items = ['exp-1', 'exp-2', 'exp-3', 'exp-4', 'exp-5', 'exp-6', 'exp-7', 'exp-8'];

  const morning = new Date(2026, 11, 22, 8, 0, 0);
  const night = new Date(2026, 11, 22, 23, 55, 0);
  assert.equal(
    selectDailyFeaturedExperiment(items, morning),
    selectDailyFeaturedExperiment(items, night)
  );

  const seen = new Set<string>();
  for (let d = 1; d <= items.length; d++) {
    const picked = selectDailyFeaturedExperiment(items, new Date(2026, 11, d, 12, 0, 0));
    assert.ok(picked !== null);
    seen.add(picked);
  }
  assert.equal(seen.size, items.length, 'All ready experiments should rotate evenly over N consecutive days');

  assert.equal(
    getCalendarDayNumber(new Date(2026, 11, 23)) - getCalendarDayNumber(new Date(2026, 11, 22)),
    1
  );
});
