import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COURSES,
  EXPERIMENTS_REGISTRY,
  SITE_TITLE,
  buildCourseSections,
  buildDocumentTitle,
  filterExperimentsByQuery,
  formatCourseHeadline,
  getCourseSectionId,
  getExperimentById,
  getExperimentRoute,
  getExperimentSlugs,
  getExperimentsByCourse,
  getSortedCourses,
} from './experimentsRegistry';

test('SITE_TITLE is set to the full Honours Physics Practical Lab Bangla name', () => {
  assert.equal(SITE_TITLE, 'অনার্স ফিজিক্স প্র্যাকটিক্যাল ল্যাব');
});

test('every registry entry has unique slug, valid route, Bangla/English names, valid course, formula, and lazy component', () => {
  const courseCodes = new Set(COURSES.map((c) => c.code));
  const seenSlugs = new Set<string>();

  assert.ok(EXPERIMENTS_REGISTRY.length >= 6);
  assert.ok(COURSES.length >= 1);

  for (const entry of EXPERIMENTS_REGISTRY) {
    assert.ok(!seenSlugs.has(entry.id), `Duplicate slug: ${entry.id}`);
    seenSlugs.add(entry.id);

    assert.match(entry.id, /^[a-z0-9-]+$/);
    assert.equal(entry.route, `/#/${entry.id}`);
    assert.ok(courseCodes.has(entry.course), `Unknown course "${entry.course}" on ${entry.id}`);
    assert.ok(entry.banglaName.trim().length > 0);
    assert.ok(entry.englishName.trim().length > 0);
    assert.ok(entry.title.includes(entry.banglaName));
    assert.ok(entry.title.includes(entry.englishName));
    assert.ok(entry.subtitle.trim().length > 0);
    assert.ok(entry.formula.trim().length > 0);
    assert.ok(entry.component !== undefined && entry.component !== null);
  }
});

test('registry helpers return matching entries, routes, courses, and titles', () => {
  const slugs = getExperimentSlugs();
  assert.equal(slugs.length, EXPERIMENTS_REGISTRY.length);
  assert.equal(buildDocumentTitle('home'), SITE_TITLE);

  for (const slug of slugs) {
    const entry = getExperimentById(slug);
    assert.ok(entry);
    assert.equal(getExperimentRoute(slug), `/#/${slug}`);
    assert.equal(buildDocumentTitle(slug), `${entry.title} | ${SITE_TITLE}`);
  }

  const totalByCourse = COURSES.reduce(
    (acc, course) => acc + getExperimentsByCourse(course.code).length,
    0
  );
  assert.equal(totalByCourse, EXPERIMENTS_REGISTRY.length);
});

test('all existing experiments are temporarily assigned under Practical-I', () => {
  assert.equal(COURSES.length, 1);
  assert.equal(COURSES[0].code, 'Practical-I');
  assert.equal(formatCourseHeadline(COURSES[0]), 'Practical-I');
  assert.equal(getExperimentsByCourse('Practical-I').length, EXPERIMENTS_REGISTRY.length);
});

test('formatCourseHeadline formats code, name, and semester cleanly without duplication', () => {
  assert.equal(
    formatCourseHeadline({
      code: 'PHY-1104',
      name: 'Practical-I',
      year: 1,
      semester: '1st Year 1st Semester',
    }),
    'PHY-1104 · Practical-I · 1st Year 1st Semester'
  );
  assert.equal(
    formatCourseHeadline({ code: 'Practical-I', name: 'Practical-I', year: 1 }),
    'Practical-I'
  );
});

test('courses sort 1st -> 2nd -> 3rd -> 4th year and empty courses stay visible when not searching', () => {
  const sampleCourses = [
    { code: 'PHY-4104', name: 'Practical-IV', year: 4 as const, semesterOrder: 1, semester: '4th Year 1st Semester' },
    { code: 'PHY-2104', name: 'Practical-II', year: 2 as const, semesterOrder: 1, semester: '2nd Year 1st Semester' },
    { code: 'PHY-1104', name: 'Practical-I', year: 1 as const, semesterOrder: 1, semester: '1st Year 1st Semester' },
    { code: 'PHY-3104', name: 'Practical-III', year: 3 as const, semesterOrder: 1, semester: '3rd Year 1st Semester' },
    { code: 'PHY-1204', name: 'Practical-Ia', year: 1 as const, semesterOrder: 2, semester: '1st Year 2nd Semester' },
  ];

  const sorted = getSortedCourses(sampleCourses);
  assert.deepEqual(
    sorted.map((c) => c.code),
    ['PHY-1104', 'PHY-1204', 'PHY-2104', 'PHY-3104', 'PHY-4104']
  );

  const sampleExperiments = [
    { course: 'PHY-1104', banglaName: 'ফ্লাইহুইল', englishName: 'Flywheel', title: 'ফ্লাইহুইল (Flywheel)' },
    { course: 'PHY-2104', banglaName: 'মিটার ব্রিজ', englishName: 'Meter Bridge', title: 'মিটার ব্রিজ (Meter Bridge)' },
  ];

  const allSections = buildCourseSections(sampleCourses, sampleExperiments, '');
  assert.equal(allSections.length, 5);
  assert.equal(allSections[1].experiments.length, 0); // empty course stays visible
  assert.equal(allSections[0].sectionId, getCourseSectionId('PHY-1104'));

  const searchEn = buildCourseSections(sampleCourses, sampleExperiments, 'meter');
  assert.equal(searchEn.length, 1);
  assert.equal(searchEn[0].course.code, 'PHY-2104');

  const searchBn = filterExperimentsByQuery(sampleExperiments, 'ফ্লাই');
  assert.equal(searchBn.length, 1);
  assert.equal(searchBn[0].englishName, 'Flywheel');
});
