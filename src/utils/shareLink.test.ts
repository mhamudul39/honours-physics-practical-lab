import test from 'node:test';
import assert from 'node:assert/strict';
import { getExperimentSlugs } from '../data/experimentsRegistry';
import {
  buildExperimentShareUrl,
  resolveLegacyHashRedirect,
  resolveLocationRoute,
  resolveRouteFromPathname,
} from './shareLink';

test('resolveRouteFromPathname maps root to home, static pages, every ready slug to itself, and unknown paths to not-found', () => {
  assert.equal(resolveRouteFromPathname('/'), 'home');
  assert.equal(resolveRouteFromPathname(''), 'home');
  assert.equal(resolveRouteFromPathname('/index.html'), 'home');
  assert.equal(resolveRouteFromPathname('/about'), 'about');
  assert.equal(resolveRouteFromPathname('/about/'), 'about');
  assert.equal(resolveRouteFromPathname('/contact'), 'contact');
  assert.equal(resolveRouteFromPathname('/CONTACT/'), 'contact');

  for (const id of getExperimentSlugs()) {
    assert.equal(resolveRouteFromPathname(`/${id}`), id);
    assert.equal(resolveRouteFromPathname(`/${id}/`), id);
    assert.equal(resolveRouteFromPathname(`/${id.toUpperCase()}`), id);
  }

  assert.equal(resolveRouteFromPathname('/xyz-abc'), 'not-found');
  assert.equal(resolveRouteFromPathname('/ohms-law'), 'not-found');
  assert.equal(resolveRouteFromPathname('/does-not-exist'), 'not-found');
  assert.equal(resolveRouteFromPathname('/nested/unknown/path'), 'not-found');
});

test('resolveLegacyHashRedirect maps old #/slug URLs to real paths and preserves in-page anchors', () => {
  assert.equal(resolveLegacyHashRedirect(''), null);
  assert.equal(resolveLegacyHashRedirect('#'), null);
  assert.equal(resolveLegacyHashRedirect('#/'), '/');
  assert.equal(resolveLegacyHashRedirect('#/home'), '/');
  assert.equal(resolveLegacyHashRedirect('#/about'), '/about');
  assert.equal(resolveLegacyHashRedirect('#/contact'), '/contact');

  for (const id of getExperimentSlugs()) {
    assert.equal(resolveLegacyHashRedirect(`#/${id}`), `/${id}`);
    assert.equal(resolveLegacyHashRedirect(`#/${id}/`), `/${id}`);
    assert.equal(resolveLegacyHashRedirect(`#${id}`), `/${id}`);
  }

  assert.equal(resolveLegacyHashRedirect('#/unknown-exp'), '/unknown-exp');
  assert.equal(resolveLegacyHashRedirect('#apparatus'), null);
  assert.equal(resolveLegacyHashRedirect('#data-table'), null);
  assert.equal(resolveLegacyHashRedirect('#calculation'), null);
  assert.equal(resolveLegacyHashRedirect('#viva'), null);
  assert.equal(resolveLegacyHashRedirect('#feedback'), null);
  assert.equal(resolveLegacyHashRedirect('#course-mechanics-properties-of-matter'), null);
});

test('resolveLocationRoute prioritizes legacy hash redirect cleanly, canonicalizes paths, and resolves direct paths', () => {
  assert.deepEqual(resolveLocationRoute('/', '#/flywheel'), {
    route: 'flywheel',
    redirectTo: '/flywheel',
  });
  assert.deepEqual(resolveLocationRoute('/flywheel', ''), {
    route: 'flywheel',
    redirectTo: null,
  });
  assert.deepEqual(resolveLocationRoute('/Flywheel/', ''), {
    route: 'flywheel',
    redirectTo: '/flywheel',
  });
  assert.deepEqual(resolveLocationRoute('/about', ''), {
    route: 'about',
    redirectTo: null,
  });
  assert.deepEqual(resolveLocationRoute('/contact', '#feedback'), {
    route: 'contact',
    redirectTo: null,
  });
  assert.deepEqual(resolveLocationRoute('/index.html', ''), {
    route: 'home',
    redirectTo: '/',
  });
  assert.deepEqual(resolveLocationRoute('/flywheel', '#apparatus'), {
    route: 'flywheel',
    redirectTo: null,
  });
  assert.deepEqual(resolveLocationRoute('/xyz-abc', ''), {
    route: 'not-found',
    redirectTo: null,
  });
  assert.deepEqual(resolveLocationRoute('/', '#/xyz-abc'), {
    route: 'not-found',
    redirectTo: '/xyz-abc',
  });
});

test('buildExperimentShareUrl produces clean canonical real-path URLs and normalizes ais-dev origin', () => {
  assert.equal(
    buildExperimentShareUrl(
      'https://honours-physics-practical-lab.physicslabbd.workers.dev',
      'flywheel'
    ),
    'https://honours-physics-practical-lab.physicslabbd.workers.dev/flywheel'
  );
  assert.equal(
    buildExperimentShareUrl('https://example.com/', 'meter-bridge'),
    'https://example.com/meter-bridge'
  );
  assert.equal(
    buildExperimentShareUrl(
      'https://ais-dev-abc123.asia-southeast1.run.app',
      'flywheel'
    ),
    'https://ais-pre-abc123.asia-southeast1.run.app/flywheel'
  );
});
