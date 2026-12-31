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

test('SITE_TITLE is set to Honours Physics Practical Lab', () => {
  assert.equal(SITE_TITLE, 'Honours Physics Practical Lab');
});

test('all 15 courses exist in exact progression order with 115 total cards and 115 ready experiments', () => {
  const expected = [
    { id: 'mechanics-properties-of-matter', headline: 'Mechanics and Properties of Matter Lab', total: 9, ready: 9 },
    { id: 'thermal-physics', headline: 'Thermal Physics Lab', total: 9, ready: 9 },
    { id: 'electricity-magnetism', headline: 'Electricity and Magnetism Lab', total: 8, ready: 8 },
    { id: 'basic-electronics', headline: 'Basic Electronics Lab', total: 8, ready: 8 },
    { id: 'optics-i', headline: 'Optics Lab I', total: 7, ready: 7 },
    { id: 'vibration-waves', headline: 'Vibration and Waves Lab', total: 7, ready: 7 },
    { id: 'optics-ii', headline: 'Optics Lab II', total: 5, ready: 5 },
    { id: 'analog-electronics', headline: 'Analog Electronics Lab', total: 8, ready: 8 },
    { id: 'modern-physics', headline: 'Modern Physics Lab', total: 9, ready: 9 },
    { id: 'computer-programming', headline: 'Computer Programming Lab', total: 6, ready: 6 },
    { id: 'digital-electronics-i', headline: 'Digital Electronics Lab I', total: 9, ready: 9 },
    { id: 'numerical-methods', headline: 'Numerical Methods Lab', total: 6, ready: 6 },
    { id: 'digital-electronics-ii', headline: 'Digital Electronics Lab II', total: 5, ready: 5 },
    { id: 'solid-state-physics', headline: 'Solid State Physics Lab', total: 9, ready: 9 },
    { id: 'spectroscopy-crystallography', headline: 'Spectroscopy and Crystallography Lab', total: 10, ready: 10 },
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
  assert.equal(counts.total, 115);
  assert.equal(counts.ready, 115);
  assert.equal(counts.comingSoon, 0);
  assert.equal(getReadyExperiments().length, 115);
});

test('every registry entry has unique slug, unique English title, English description, no Bangla characters, and no course codes/year labels', () => {
  const banglaRegex = /[\u0980-\u09FF]/;
  const courseIds = new Set(COURSES.map((c) => c.id));
  const seenSlugs = new Set<string>();
  const seenTitles = new Set<string>();

  for (const course of COURSES) {
    assert.doesNotMatch(course.headline, /\bPHY-\d+|year|semester/i);
    assert.doesNotMatch(course.headline, banglaRegex);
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
    assert.equal(entry.banglaName, '');
    assert.ok(entry.descriptionEn.trim().length > 0, `Missing English description on ${entry.id}`);
    assert.equal(entry.title, entry.englishName);
    assert.doesNotMatch(entry.englishName, /\bPHY-\d+|year|semester/i);
    assert.doesNotMatch(entry.englishName, banglaRegex);
    assert.doesNotMatch(entry.descriptionEn, banglaRegex);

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

test('ready route helpers return all 115 ready experiments with real URL paths', () => {
  const slugs = getExperimentSlugs();
  assert.deepEqual(
    slugs.sort(),
    [
      'adc-and-dac',
      'af-amplifier',
      'atomic-spectra-hydrogen-balmer',
      'band-gap-semiconductor',
      'band-gap-tauc-plot',
      'beer-lambert-law-spectrophotometer',
      'beta-max-energy-foil',
      'bh-curve-hysteresis',
      'boolean-minimization-kmap',
      'c-structure',
      'calibration-thermocouple-neutral-temp',
      'coefficient-of-linear-expansion',
      'coefficient-of-viscosity-capillary',
      'combinational-logic-circuits',
      'compound-pendulum',
      'counter-and-shift-register',
      'crystal-structure-cubic-lattice',
      'curve-fitting-least-squares',
      'dielectric-constant-capacitor',
      'dielectric-constant-ferroelectric',
      'digital-counters',
      'digital-logic-families',
      'dispersive-power-prism',
      'doppler-effect-ultrasonic',
      'e-by-m-electron',
      'electronics-instrumentation',
      'ferromagnetic-curie-temp',
      'fet-mosfet-characteristics',
      'flywheel',
      'four-probe-germanium',
      'four-probe-resistivity',
      'franck-hertz-experiment',
      'ftir-force-constant',
      'full-wave-rectifier',
      'gamma-absorption-coefficient',
      'gauss-elimination-linear-equations',
      'gm-counter-plateau',
      'gm-efficiency-beta',
      'half-wave-rectifier',
      'hall-effect',
      'hartley-colpitts-oscillator',
      'heat-and-wave-equation',
      'heat-flow-phase-transitions',
      'ic-555-timer',
      'inverse-square-law-gamma',
      'io-library-functions',
      'iv-si-diode',
      'iv-zener-diode',
      'katers-pendulum',
      'kirchhoffs-laws',
      'laser-wavelength-diffraction-grating',
      'lees-disc',
      'lissajous-figure',
      'loops-array-string-pointer',
      'magnetic-field-solenoid-hall-probe',
      'magnetoresistance',
      'matlab-equations-graphs',
      'measuring-instruments',
      'meldes-experiment',
      'meter-bridge',
      'michelson-interferometer',
      'millikans-oil-drop',
      'multiplexer-and-demultiplexer',
      'newtons-rings-radius',
      'newtons-rings-wavelength',
      'numerical-differentiation-interpolation',
      'ode-runge-kutta',
      'ohms-law',
      'op-amp-integrator-differentiator',
      'op-amp-inverting-non-inverting',
      'particle-size-scherrer',
      'phase-shift-oscillator',
      'photoelectric-effect',
      'platinum-resistance-thermometer',
      'post-office-box',
      'programming-environment',
      'pulse-generators-astable-monostable',
      'raman-spectra-force-constant',
      'rc-wave-shaping-op-amp',
      'refractive-index-prism',
      'resolving-power-grating',
      'searles-apparatus',
      'selection-logic-functions',
      'sequential-logic-flip-flops',
      'shift-registers',
      'single-slit-diffraction',
      'solar-cell-characteristics',
      'sonometer',
      'specific-heat-calorimeter',
      'specific-resistance-wire',
      'specific-rotation-polarimeter',
      'spectrometer-setup',
      'spring-constant-effective-mass',
      'standing-waves-harmonics',
      'stefan-boltzmann-law',
      'strain-williamson-hall',
      'surface-tension-mercury-quincke',
      'surface-tension-water-capillary',
      'text-file-handling',
      'thermal-conductivity-copper-searle',
      'thermistor-temperature-coefficient',
      'thermo-emf-thermocouple',
      'thin-film-thickness-uv-vis',
      'transistor-amplifier',
      'transistor-ce-hybrid-params',
      'transistor-characteristics',
      'transistor-radio-receiver',
      'transistor-radio-transmitter',
      'ujt-characteristics',
      'ultrasonic-velocity-liquid',
      'wavelength-biprism',
      'x-ray-diffraction-bragg-law',
      'xrd-indexing-cubic-crystal',
      'youngs-double-slit',
      'youngs-modulus-bending',
    ]
  );

  assert.equal(
    buildDocumentTitle('home'),
    `${SITE_TITLE} | Physics Lab BD`
  );
  assert.equal(getExperimentById('nonexistent-experiment-slug'), undefined);

  for (const slug of slugs) {
    const entry = getExperimentById(slug);
    assert.ok(entry);
    assert.equal(getExperimentRoute(slug), `/${slug}`);
    assert.equal(buildDocumentTitle(slug), `${entry.englishName} | ${SITE_TITLE}`);
  }
});

test('course filtering supports English title and English description across all 15 courses', () => {
  const allSections = buildCourseSections(COURSES, EXPERIMENTS_REGISTRY, '');
  assert.equal(allSections.length, 15);
  assert.equal(allSections[0].sectionId, getCourseSectionId('mechanics-properties-of-matter'));
  assert.equal(allSections[14].sectionId, getCourseSectionId('spectroscopy-crystallography'));

  const searchEn = buildCourseSections(COURSES, EXPERIMENTS_REGISTRY, 'meter bridge');
  const emSection = searchEn.find((s) => s.course.id === 'electricity-magnetism');
  assert.ok(emSection);
  assert.equal(emSection.experiments[0].id, 'meter-bridge');

  const searchFlywheel = buildCourseSections(COURSES, EXPERIMENTS_REGISTRY, 'flywheel');
  assert.equal(searchFlywheel.length, 1);
  assert.equal(searchFlywheel[0].course.id, 'mechanics-properties-of-matter');
  assert.equal(searchFlywheel[0].experiments[0].id, 'flywheel');

  const searchDesc = buildCourseSections(COURSES, EXPERIMENTS_REGISTRY, 'Miller indices');
  assert.equal(searchDesc.length, 1);
  assert.equal(searchDesc[0].course.id, 'spectroscopy-crystallography');
  assert.equal(searchDesc[0].experiments[0].id, 'xrd-indexing-cubic-crystal');

  const searchMulti = filterExperimentsByQuery(EXPERIMENTS_REGISTRY, 'Band Gap');
  assert.equal(searchMulti.length, 3);

  const searchTaucFwd = filterExperimentsByQuery(EXPERIMENTS_REGISTRY, 'Tauc Band Gap');
  const searchTaucRev = filterExperimentsByQuery(EXPERIMENTS_REGISTRY, 'band gap tauc');
  assert.equal(searchTaucFwd.length, 1);
  assert.equal(searchTaucFwd[0].id, 'band-gap-tauc-plot');
  assert.equal(searchTaucRev.length, 1);
  assert.equal(searchTaucRev[0].id, 'band-gap-tauc-plot');

  const searchHyphen = filterExperimentsByQuery(EXPERIMENTS_REGISTRY, 'four-probe germanium');
  const searchSpace = filterExperimentsByQuery(EXPERIMENTS_REGISTRY, 'germanium four probe');
  assert.equal(searchHyphen.length, 1);
  assert.equal(searchHyphen[0].id, 'four-probe-germanium');
  assert.equal(searchSpace.length, 1);
  assert.equal(searchSpace[0].id, 'four-probe-germanium');

  const searchOpAmp = filterExperimentsByQuery(EXPERIMENTS_REGISTRY, 'op amp integrator');
  assert.ok(searchOpAmp.some((e) => e.id === 'op-amp-integrator-differentiator'));

  const searchNone = filterExperimentsByQuery(EXPERIMENTS_REGISTRY, 'nonexistent quantum toaster');
  assert.equal(searchNone.length, 0);
});
