import test from 'node:test';
import assert from 'node:assert/strict';
import { getExperimentSlugs } from '../data/experimentsRegistry';
import {
  buildExperimentShareUrl,
  resolveRouteFromHash,
} from './shareLink';

test('resolveRouteFromHash maps empty and root hashes to home', () => {
  assert.equal(resolveRouteFromHash(''), 'home');
  assert.equal(resolveRouteFromHash('#'), 'home');
  assert.equal(resolveRouteFromHash('#/'), 'home');
  assert.equal(resolveRouteFromHash('#/home'), 'home');
});

test('resolveRouteFromHash maps every registered experiment hash directly', () => {
  for (const id of getExperimentSlugs()) {
    assert.equal(resolveRouteFromHash(`#/${id}`), id);
    assert.equal(resolveRouteFromHash(`#${id}`), id);
    assert.equal(resolveRouteFromHash(`#/${id}/`), id);
  }
});

test('resolveRouteFromHash ignores in-page section anchors and falls back unknown routes to home', () => {
  assert.equal(resolveRouteFromHash('#apparatus'), null);
  assert.equal(resolveRouteFromHash('#data-table'), null);
  assert.equal(resolveRouteFromHash('#calculation'), null);
  assert.equal(resolveRouteFromHash('#viva'), null);
  assert.equal(resolveRouteFromHash('#course-mechanics-properties-of-matter'), null);
  assert.equal(resolveRouteFromHash('#course-spectroscopy-crystallography'), null);
  assert.equal(resolveRouteFromHash('#/ohms-law'), 'home');
  assert.equal(resolveRouteFromHash('#/does-not-exist'), 'home');
});

test('buildExperimentShareUrl produces clean canonical hash URLs and normalizes ais-dev origin', () => {
  assert.equal(
    buildExperimentShareUrl('https://example.com', '/', 'flywheel'),
    'https://example.com/#/flywheel'
  );
  assert.equal(
    buildExperimentShareUrl('https://example.com/', '/app/', 'meter-bridge'),
    'https://example.com/app/#/meter-bridge'
  );
  assert.equal(
    buildExperimentShareUrl(
      'https://ais-dev-abc123.asia-southeast1.run.app',
      '/',
      'flywheel'
    ),
    'https://ais-pre-abc123.asia-southeast1.run.app/#/flywheel'
  );
});
