import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APPARATUS_STICKY_MAX_WIDTH,
  shouldDockApparatus,
} from './apparatusSticky';

test('never docks on desktop or tablet viewports (>= 768px)', () => {
  assert.equal(
    shouldDockApparatus({
      viewportWidth: 1440,
      headerBottomPx: 64,
      sentinelTopPx: -200,
      dataSectionBottomPx: 900,
      dockedHeightPx: 148,
    }),
    false
  );
  assert.equal(
    shouldDockApparatus({
      viewportWidth: APPARATUS_STICKY_MAX_WIDTH + 1,
      headerBottomPx: 60,
      sentinelTopPx: -120,
      dataSectionBottomPx: 800,
      dockedHeightPx: 148,
    }),
    false
  );
});

test('stays undocked on phone before scrolling down to the diagram', () => {
  assert.equal(
    shouldDockApparatus({
      viewportWidth: 390,
      headerBottomPx: 56,
      sentinelTopPx: 220,
      dataSectionBottomPx: 1400,
      dockedHeightPx: 148,
    }),
    false
  );
});

test('docks on phone when scrolling down into controls and data entry', () => {
  assert.equal(
    shouldDockApparatus({
      viewportWidth: 390,
      headerBottomPx: 56,
      sentinelTopPx: 56,
      dataSectionBottomPx: 1100,
      dockedHeightPx: 148,
    }),
    true
  );
  assert.equal(
    shouldDockApparatus({
      viewportWidth: 390,
      headerBottomPx: 60,
      sentinelTopPx: -320,
      dataSectionBottomPx: 520,
      dockedHeightPx: 148,
    }),
    true
  );
});

test('un-docks cleanly on phone once user scrolls past the data table into Calculation/Viva', () => {
  assert.equal(
    shouldDockApparatus({
      viewportWidth: 390,
      headerBottomPx: 56,
      sentinelTopPx: -900,
      dataSectionBottomPx: 180,
      dockedHeightPx: 148,
    }),
    false
  );
});

test('stays docked if no data section is found after scrolling past diagram on phone', () => {
  assert.equal(
    shouldDockApparatus({
      viewportWidth: 390,
      headerBottomPx: 56,
      sentinelTopPx: -150,
      dataSectionBottomPx: null,
      dockedHeightPx: 148,
    }),
    true
  );
});
