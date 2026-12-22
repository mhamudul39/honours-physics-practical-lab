import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getExperimentSlugs, getReadyExperiments, SITE_TITLE } from '../data/experimentsRegistry';
import {
  CANONICAL_ORIGIN,
  HOME_SEO_TITLE,
  buildRouteSeo,
} from './seo';
import {
  SITEMAP_CANONICAL_ORIGIN,
  extractReadySlugsFromRegistrySource,
  generateRobotsTxt,
  generateSitemapXml,
} from './sitemap';

test('buildRouteSeo returns exact home title, Bangla+English description, and canonical URL', () => {
  const seo = buildRouteSeo('home');
  assert.equal(seo.title, 'Honours Physics Practical Lab | অনার্স ফিজিক্স প্র্যাকটিক্যাল ল্যাব');
  assert.equal(seo.title, HOME_SEO_TITLE);
  assert.equal(seo.canonicalUrl, `${CANONICAL_ORIGIN}/`);
  assert.equal(seo.robots, 'index, follow');
  assert.match(seo.description, /Bangladesh/i);
  assert.match(seo.description, /apparatus/i);
  assert.match(seo.description, /viva/i);
  assert.match(seo.description, /অনার্স/);
});

test('buildRouteSeo produces unique experiment title, description, and canonical real path for every ready experiment', () => {
  for (const exp of getReadyExperiments()) {
    const seo = buildRouteSeo(exp.id);
    assert.equal(seo.title, `${exp.englishName} | ${SITE_TITLE}`);
    assert.equal(seo.canonicalUrl, `${CANONICAL_ORIGIN}/${exp.id}`);
    assert.equal(seo.robots, 'index, follow');
    assert.ok(seo.description.includes(exp.englishName));
    assert.ok(seo.description.includes(exp.banglaName));
  }
});

test('buildRouteSeo sets noindex on 404 not-found route', () => {
  const seo = buildRouteSeo('not-found');
  assert.match(seo.title, /404/);
  assert.equal(seo.robots, 'noindex, follow');
});

test('extractReadySlugsFromRegistrySource matches getExperimentSlugs() 100% and generates valid sitemap & robots.txt', () => {
  const registrySource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/data/experimentsRegistry.ts'),
    'utf-8'
  );
  const extracted = extractReadySlugsFromRegistrySource(registrySource);
  assert.deepEqual(extracted, getExperimentSlugs());
  assert.equal(extracted.length, 8);

  const xml = generateSitemapXml(SITEMAP_CANONICAL_ORIGIN, extracted, '2026-12-22');
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes(`<loc>${SITEMAP_CANONICAL_ORIGIN}/</loc>`));
  for (const slug of extracted) {
    assert.ok(
      xml.includes(`<loc>${SITEMAP_CANONICAL_ORIGIN}/${slug}</loc>`),
      `Missing /${slug} in sitemap.xml`
    );
  }
  assert.ok(!xml.includes('/#/'), 'Sitemap must not contain hash URLs');

  const robots = generateRobotsTxt(SITEMAP_CANONICAL_ORIGIN);
  assert.ok(robots.includes('User-agent: *'));
  assert.ok(robots.includes('Allow: /'));
  assert.ok(robots.includes(`Sitemap: ${SITEMAP_CANONICAL_ORIGIN}/sitemap.xml`));
});
