import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COURSES,
  EXPERIMENTS_REGISTRY,
  SITE_TITLE,
  buildCourseSections,
  buildDocumentTitle,
  filterExperimentsByQuery,
  getCourseSectionId,
  getExperimentById,
  getExperimentCounts,
  getExperimentRoute,
  getExperimentSlugs,
  getExperimentsByCourse,
  getReadyExperiments,
} from './experimentsRegistry';

test('SITE_TITLE is set to the full Honours Physics Practical Lab Bangla name', () => {
  assert.equal(SITE_TITLE, 'অনার্স ফিজিক্স প্র্যাকটিক্যাল ল্যাব');
});

test('all 15 courses exist in exact progression order with 98 total cards and 8 ready experiments', () => {
  const expected = [
    { id: 'mechanics-properties-of-matter', headline: 'Mechanics and Properties of Matter Lab · বলবিদ্যা ও পদার্থের ধর্ম ল্যাব', total: 9, ready: 5 },
    { id: 'thermal-physics', headline: 'Thermal Physics Lab · তাপ পদার্থবিজ্ঞান ল্যাব', total: 7, ready: 1 },
    { id: 'electricity-magnetism', headline: 'Electricity and Magnetism Lab · তড়িৎ ও চুম্বকত্ব ল্যাব', total: 6, ready: 1 },
    { id: 'basic-electronics', headline: 'Basic Electronics Lab · মৌলিক ইলেকট্রনিক্স ল্যাব', total: 7, ready: 0 },
    { id: 'optics-i', headline: 'Optics Lab I · আলোক ল্যাব ১', total: 7, ready: 0 },
    { id: 'vibration-waves', headline: 'Vibration and Waves Lab · কম্পন ও তরঙ্গ ল্যাব', total: 6, ready: 1 },
    { id: 'optics-ii', headline: 'Optics Lab II · আলোক ল্যাব ২', total: 4, ready: 0 },
    { id: 'analog-electronics', headline: 'Analog Electronics Lab · অ্যানালগ ইলেকট্রনিক্স ল্যাব', total: 8, ready: 0 },
    { id: 'modern-physics', headline: 'Modern Physics Lab · আধুনিক পদার্থবিজ্ঞান ল্যাব', total: 6, ready: 0 },
    { id: 'computer-programming', headline: 'Computer Programming Lab · কম্পিউটার প্রোগ্রামিং ল্যাব', total: 6, ready: 0 },
    { id: 'digital-electronics-i', headline: 'Digital Electronics Lab I · ডিজিটাল ইলেকট্রনিক্স ল্যাব ১', total: 8, ready: 0 },
    { id: 'numerical-methods', headline: 'Numerical Methods Lab · সংখ্যাগত পদ্ধতি ল্যাব', total: 5, ready: 0 },
    { id: 'digital-electronics-ii', headline: 'Digital Electronics Lab II · ডিজিটাল ইলেকট্রনিক্স ল্যাব ২', total: 4, ready: 0 },
    { id: 'solid-state-physics', headline: 'Solid State Physics Lab · কঠিন অবস্থা পদার্থবিজ্ঞান ল্যাব', total: 7, ready: 0 },
    { id: 'spectroscopy-crystallography', headline: 'Spectroscopy and Crystallography Lab · বর্ণালী ও কেলাসবিদ্যা ল্যাব', total: 8, ready: 0 },
  ] as const;

  assert.equal(COURSES.length, 15);
  expected.forEach((exp, idx) => {
    const course = COURSES[idx];
    assert.equal(course.id, exp.id);
    assert.equal(course.headline, exp.headline);

    const items = getExperimentsByCourse(course.id);
    assert.equal(items.length, exp.total, `Expected ${exp.total} experiments in ${course.id}`);
    assert.equal(
      items.filter((i) => i.status === 'ready').length,
      exp.ready,
      `Expected ${exp.ready} ready experiments in ${course.id}`
    );
  });

  const counts = getExperimentCounts();
  assert.equal(counts.total, 98);
  assert.equal(counts.ready, 8);
  assert.equal(counts.comingSoon, 90);
  assert.equal(getReadyExperiments().length, 8);
});

test('every registry entry has unique slug, unique English title within course, valid course, Bangla subtitle & description, and no course codes/year labels', () => {
  const courseIds = new Set(COURSES.map((c) => c.id));
  const seenSlugs = new Set<string>();
  const seenTitles = new Set<string>();

  for (const course of COURSES) {
    assert.doesNotMatch(course.headline, /\bPHY-\d+|year|semester|বর্ষ|সেমিস্টার/i);
  }

  for (const entry of EXPERIMENTS_REGISTRY) {
    assert.ok(!seenSlugs.has(entry.id), `Duplicate slug: ${entry.id}`);
    seenSlugs.add(entry.id);

    const titleKey = entry.englishName.trim().toLowerCase();
    assert.ok(!seenTitles.has(titleKey), `Duplicate experiment title: ${entry.englishName}`);
    seenTitles.add(titleKey);

    assert.match(entry.id, /^[a-z0-9-]+$/);
    assert.ok(courseIds.has(entry.course), `Unknown course "${entry.course}" on ${entry.id}`);
    assert.ok(entry.englishName.trim().length > 0);
    assert.ok(entry.banglaName.trim().length > 0);
    assert.ok(entry.descriptionBn.trim().length > 0, `Missing Bangla description on ${entry.id}`);
    assert.equal(entry.title, entry.englishName);
    assert.doesNotMatch(entry.englishName, /\bPHY-\d+|year|semester/i);
    assert.doesNotMatch(entry.banglaName, /বর্ষ|সেমিস্টার/i);

    if (entry.status === 'ready') {
      assert.equal(entry.route, `/${entry.id}`);
      assert.ok(entry.component !== undefined && entry.component !== null);
    } else {
      assert.equal(entry.status, 'coming-soon');
      assert.equal(entry.route, undefined);
      assert.equal(entry.component, undefined);
    }
  }
});

test('ready route helpers return only the 8 ready experiments with real URL paths', () => {
  const slugs = getExperimentSlugs();
  assert.deepEqual(
    slugs.sort(),
    [
      'compound-pendulum',
      'flywheel',
      'katers-pendulum',
      'lees-disc',
      'measuring-instruments',
      'meter-bridge',
      'searles-apparatus',
      'sonometer',
    ]
  );

  assert.equal(
    buildDocumentTitle('home'),
    `Honours Physics Practical Lab | ${SITE_TITLE}`
  );
  assert.equal(getExperimentById('youngs-modulus-bending'), undefined);

  for (const slug of slugs) {
    const entry = getExperimentById(slug);
    assert.ok(entry);
    assert.equal(getExperimentRoute(slug), `/${slug}`);
    assert.equal(buildDocumentTitle(slug), `${entry.englishName} | ${SITE_TITLE}`);
  }
});

test('course filtering supports English, Bangla name, and Bangla description across all 15 courses', () => {
  const allSections = buildCourseSections(COURSES, EXPERIMENTS_REGISTRY, '');
  assert.equal(allSections.length, 15);
  assert.equal(allSections[0].sectionId, getCourseSectionId('mechanics-properties-of-matter'));
  assert.equal(allSections[14].sectionId, getCourseSectionId('spectroscopy-crystallography'));

  const searchEn = buildCourseSections(COURSES, EXPERIMENTS_REGISTRY, 'meter bridge');
  assert.equal(searchEn.length, 1);
  assert.equal(searchEn[0].course.id, 'electricity-magnetism');
  assert.equal(searchEn[0].experiments[0].id, 'meter-bridge');

  const searchBn = buildCourseSections(COURSES, EXPERIMENTS_REGISTRY, 'ফ্লাইহুইল');
  assert.equal(searchBn.length, 1);
  assert.equal(searchBn[0].course.id, 'mechanics-properties-of-matter');
  assert.equal(searchBn[0].experiments[0].id, 'flywheel');

  const searchDesc = buildCourseSections(COURSES, EXPERIMENTS_REGISTRY, 'মিলার সূচক');
  assert.equal(searchDesc.length, 1);
  assert.equal(searchDesc[0].course.id, 'spectroscopy-crystallography');
  assert.equal(searchDesc[0].experiments[0].id, 'xrd-indexing-cubic-crystal');

  const searchMulti = filterExperimentsByQuery(EXPERIMENTS_REGISTRY, 'Band Gap');
  assert.equal(searchMulti.length, 3);
});
