import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPERIMENTS_REGISTRY,
  SECTORS,
  SITE_TITLE,
  buildDocumentTitle,
  buildSectorSections,
  filterExperimentsByQuery,
  getExperimentById,
  getExperimentRoute,
  getExperimentSlugs,
  getExperimentsBySector,
  getReadyExperiments,
  getSectorSectionId,
} from './experimentsRegistry';

test('SITE_TITLE is set to the full Honours Physics Practical Lab Bangla name', () => {
  assert.equal(SITE_TITLE, 'অনার্স ফিজিক্স প্র্যাকটিক্যাল ল্যাব');
});

test('all 7 sectors exist in syllabus order with exact counts and combined English · Bangla headlines', () => {
  const expected = [
    { id: 'mechanics', headline: 'Mechanics Lab · বলবিদ্যা ল্যাব', total: 9, ready: 4 },
    { id: 'heat', headline: 'Heat Lab · তাপ ল্যাব', total: 7, ready: 1 },
    { id: 'electricity', headline: 'Electricity Lab · তড়িৎ ল্যাব', total: 7, ready: 1 },
    { id: 'vibration-waves', headline: 'Vibration and Waves Lab · কম্পন ও তরঙ্গ ল্যাব', total: 6, ready: 1 },
    { id: 'optics', headline: 'Optics Lab · আলোক ল্যাব', total: 10, ready: 0 },
    { id: 'electronics', headline: 'Electronics Lab · ইলেকট্রনিক্স ল্যাব', total: 11, ready: 0 },
    { id: 'modern-nuclear', headline: 'Modern and Nuclear Lab · আধুনিক ও নিউক্লিয়ার ল্যাব', total: 6, ready: 0 },
  ] as const;

  assert.equal(SECTORS.length, expected.length);
  expected.forEach((exp, idx) => {
    const sector = SECTORS[idx];
    assert.equal(sector.id, exp.id);
    assert.equal(sector.headline, exp.headline);

    const items = getExperimentsBySector(sector.id);
    assert.equal(items.length, exp.total, `Expected ${exp.total} experiments in ${sector.id}`);
    assert.equal(
      items.filter((i) => i.status === 'ready').length,
      exp.ready,
      `Expected ${exp.ready} ready experiments in ${sector.id}`
    );
  });

  assert.equal(EXPERIMENTS_REGISTRY.length, 56);
  assert.equal(getReadyExperiments().length, 7);
});

test('every registry entry has unique slug, valid sector, English title, Bangla subtitle, and ready entries have routes and lazy components', () => {
  const sectorIds = new Set(SECTORS.map((s) => s.id));
  const seenSlugs = new Set<string>();

  for (const entry of EXPERIMENTS_REGISTRY) {
    assert.ok(!seenSlugs.has(entry.id), `Duplicate slug: ${entry.id}`);
    seenSlugs.add(entry.id);

    assert.match(entry.id, /^[a-z0-9-]+$/);
    assert.ok(sectorIds.has(entry.sector), `Unknown sector "${entry.sector}" on ${entry.id}`);
    assert.ok(entry.englishName.trim().length > 0);
    assert.ok(entry.banglaName.trim().length > 0);
    assert.equal(entry.title, entry.englishName);

    if (entry.status === 'ready') {
      assert.equal(entry.route, `/#/${entry.id}`);
      assert.ok(entry.component !== undefined && entry.component !== null);
    } else {
      assert.equal(entry.status, 'coming-soon');
      assert.equal(entry.route, undefined);
      assert.equal(entry.component, undefined);
    }
  }
});

test('ready route helpers return only the 7 ready experiments with English primary document titles', () => {
  const slugs = getExperimentSlugs();
  assert.deepEqual(
    slugs.sort(),
    [
      'flywheel',
      'katers-pendulum',
      'lees-disc',
      'measuring-instruments',
      'meter-bridge',
      'searles-apparatus',
      'sonometer',
    ]
  );

  assert.equal(buildDocumentTitle('home'), SITE_TITLE);
  assert.equal(getExperimentById('compound-pendulum'), undefined);

  for (const slug of slugs) {
    const entry = getExperimentById(slug);
    assert.ok(entry);
    assert.equal(getExperimentRoute(slug), `/#/${slug}`);
    assert.equal(buildDocumentTitle(slug), `${entry.englishName} | ${SITE_TITLE}`);
  }
});

test('sector filtering supports English and Bangla queries and hides empty sectors during search', () => {
  const allSections = buildSectorSections(SECTORS, EXPERIMENTS_REGISTRY, '');
  assert.equal(allSections.length, 7);
  assert.equal(allSections[0].sectionId, getSectorSectionId('mechanics'));

  const searchEn = buildSectorSections(SECTORS, EXPERIMENTS_REGISTRY, 'meter bridge');
  assert.equal(searchEn.length, 1);
  assert.equal(searchEn[0].sector.id, 'electricity');
  assert.equal(searchEn[0].experiments[0].id, 'meter-bridge');

  const searchBn = buildSectorSections(SECTORS, EXPERIMENTS_REGISTRY, 'ফ্লাইহুইল');
  assert.equal(searchBn.length, 1);
  assert.equal(searchBn[0].sector.id, 'mechanics');
  assert.equal(searchBn[0].experiments[0].id, 'flywheel');

  const searchShared = filterExperimentsByQuery(EXPERIMENTS_REGISTRY, 'Thermocouple');
  assert.ok(searchShared.length >= 3);
});

test('home page sections follow exact study progression order with no year/semester labels', () => {
  const sections = buildSectorSections(SECTORS, EXPERIMENTS_REGISTRY, '');
  const expectedOrder: Record<string, string[]> = {
    mechanics: [
      'measuring-instruments',
      'compound-pendulum',
      'katers-pendulum',
      'flywheel',
      'youngs-modulus-bending',
      'searles-apparatus',
      'surface-tension-water-capillary',
      'surface-tension-mercury-quincke',
      'coefficient-of-viscosity-capillary',
    ],
    heat: [
      'specific-heat-calorimeter',
      'coefficient-of-linear-expansion',
      'lees-disc',
      'thermal-conductivity-copper-searle',
      'platinum-resistance-thermometer',
      'thermo-emf-thermocouple',
      'calibration-thermocouple-neutral-temp',
    ],
    electricity: [
      'ohms-law',
      'kirchhoffs-laws',
      'meter-bridge',
      'specific-resistance-wire',
      'post-office-box',
      'calibration-of-thermocouple',
      'millikans-oil-drop',
    ],
    'vibration-waves': [
      'spring-constant-effective-mass',
      'sonometer',
      'meldes-experiment',
      'standing-waves-harmonics',
      'lissajous-figure',
      'doppler-effect-ultrasonic',
    ],
    optics: [
      'spectrometer-setup',
      'refractive-index-prism',
      'dispersive-power-prism',
      'newtons-rings',
      'wavelength-biprism',
      'specific-rotation-polarimeter',
      'youngs-double-slit',
      'single-slit-diffraction',
      'resolving-power-grating',
      'michelson-interferometer',
    ],
    electronics: [
      'oscilloscope-function-generator',
      'iv-si-diode',
      'iv-zener-diode',
      'half-wave-rectifier',
      'full-wave-rectifier',
      'transistor-characteristics',
      'transistor-amplifier',
      'op-amp-amplifier',
      'ic-555-timer',
      'logic-gates-boolean',
      'flip-flops-counters',
    ],
    'modern-nuclear': [
      'e-by-m-electron',
      'band-gap-semiconductor',
      'hall-effect',
      'gm-counter-plateau',
      'inverse-square-law-gamma',
      'absorption-coefficient-gamma',
    ],
  };

  assert.deepEqual(
    sections.map((s) => s.sector.id),
    Object.keys(expectedOrder)
  );

  for (const section of sections) {
    assert.deepEqual(
      section.experiments.map((e) => e.id),
      expectedOrder[section.sector.id],
      `Wrong order in sector ${section.sector.id}`
    );
    assert.doesNotMatch(section.headline, /year|semester|বর্ষ|সেমিস্টার/i);
    for (const exp of section.experiments) {
      assert.doesNotMatch(exp.englishName, /year|semester|stokes/i);
      assert.doesNotMatch(exp.banglaName, /বর্ষ|সেমিস্টার/i);
    }
  }

  const viscosity = EXPERIMENTS_REGISTRY.find((e) => e.id === 'coefficient-of-viscosity-capillary');
  assert.equal(viscosity?.englishName, 'Coefficient of Viscosity by Capillary Tube');

  const thermoNeutral = EXPERIMENTS_REGISTRY.find(
    (e) => e.id === 'calibration-thermocouple-neutral-temp'
  );
  assert.equal(thermoNeutral?.englishName, 'Calibration of Thermocouple and Neutral Temperature');
});
