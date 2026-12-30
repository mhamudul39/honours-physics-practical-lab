import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getExperimentSlugs, getReadyExperiments, SITE_TITLE } from '../data/experimentsRegistry';
import {
  CANONICAL_ORIGIN,
  HOME_SEO_TITLE,
  OG_IMAGE_URL,
  buildRouteSeo,
} from './seo';
import {
  SITEMAP_CANONICAL_ORIGIN,
  extractReadySlugsFromRegistrySource,
  generateRobotsTxt,
  generateSitemapXml,
} from './sitemap';

test('buildRouteSeo returns English home title, description, OG image, and canonical URL', () => {
  assert.equal(CANONICAL_ORIGIN, 'https://lab.physicslabbd.workers.dev');
  assert.equal(SITEMAP_CANONICAL_ORIGIN, 'https://lab.physicslabbd.workers.dev');
  const seo = buildRouteSeo('home');
  assert.equal(seo.title, 'Honours Physics Practical Lab | Physics Lab BD');
  assert.equal(seo.title, HOME_SEO_TITLE);
  assert.equal(seo.canonicalUrl, `${CANONICAL_ORIGIN}/`);
  assert.equal(seo.ogImage, OG_IMAGE_URL);
  assert.equal(seo.robots, 'index, follow');
  assert.match(seo.description, /Physics Lab BD/i);
  assert.match(seo.description, /apparatus/i);
  assert.match(seo.description, /viva/i);
  assert.doesNotMatch(seo.title, /[\u0980-\u09FF]/);
  assert.doesNotMatch(seo.description, /[\u0980-\u09FF]/);
});

test('buildRouteSeo supports /about and /contact routes with English descriptions and OG image', () => {
  const about = buildRouteSeo('about');
  assert.equal(about.canonicalUrl, `${CANONICAL_ORIGIN}/about`);
  assert.equal(about.ogImage, OG_IMAGE_URL);
  assert.equal(about.robots, 'index, follow');
  assert.match(about.title, /About/);
  assert.doesNotMatch(about.description, /[\u0980-\u09FF]/);

  const contact = buildRouteSeo('contact');
  assert.equal(contact.canonicalUrl, `${CANONICAL_ORIGIN}/contact`);
  assert.equal(contact.ogImage, OG_IMAGE_URL);
  assert.equal(contact.robots, 'index, follow');
  assert.match(contact.title, /Contact/);
  assert.doesNotMatch(contact.description, /[\u0980-\u09FF]/);
});

test('buildRouteSeo produces unique English experiment title, description, OG image, and canonical real path for every ready experiment', () => {
  for (const exp of getReadyExperiments()) {
    const seo = buildRouteSeo(exp.id);
    assert.equal(seo.title, `${exp.englishName} | ${SITE_TITLE}`);
    assert.equal(seo.canonicalUrl, `${CANONICAL_ORIGIN}/${exp.id}`);
    assert.equal(seo.ogImage, OG_IMAGE_URL);
    assert.equal(seo.robots, 'index, follow');
    assert.ok(seo.description.includes(exp.englishName));
    assert.doesNotMatch(seo.title, /[\u0980-\u09FF]/);
    assert.doesNotMatch(seo.description, /[\u0980-\u09FF]/);
  }
});

test('buildRouteSeo sets noindex on 404 not-found route', () => {
  const seo = buildRouteSeo('not-found');
  assert.match(seo.title, /404/);
  assert.equal(seo.robots, 'noindex, follow');
  assert.doesNotMatch(seo.description, /[\u0980-\u09FF]/);
});

test('extractReadySlugsFromRegistrySource matches getExperimentSlugs() 100% and generates valid sitemap & robots.txt', () => {
  const registrySource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/data/experimentsRegistry.ts'),
    'utf-8'
  );
  const extracted = extractReadySlugsFromRegistrySource(registrySource);
  assert.deepEqual(extracted, getExperimentSlugs());
  assert.equal(extracted.length, 105);

  const xml = generateSitemapXml(SITEMAP_CANONICAL_ORIGIN, extracted, '2026-12-22');
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes(`<loc>${SITEMAP_CANONICAL_ORIGIN}/</loc>`));
  assert.ok(xml.includes(`<loc>${SITEMAP_CANONICAL_ORIGIN}/about</loc>`));
  assert.ok(xml.includes(`<loc>${SITEMAP_CANONICAL_ORIGIN}/contact</loc>`));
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
