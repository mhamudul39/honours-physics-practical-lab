import test from 'node:test';
import assert from 'node:assert/strict';
import { getReadyExperiments } from './experimentsRegistry';
import {
  EXPERIMENT_LEARNING_GUIDES,
  GUIDE_TEXTS,
  getLearningGuide,
  toBanglaDigits,
} from './learningGuides';
import { MEASURING_TABS } from './measuringInstrumentsContent';

test('GUIDE_TEXTS matches every exact Bangla string character by character', () => {
  assert.equal(GUIDE_TEXTS.instrumentHeading, 'যন্ত্র পরিচিতি (Instrument Guide)');
  assert.equal(GUIDE_TEXTS.whatItDoes, 'কী কাজে লাগে');
  assert.equal(GUIDE_TEXTS.howToUse, 'কীভাবে ব্যবহার করবে');
  assert.equal(GUIDE_TEXTS.commonMistakes, 'সাধারণ ভুল');
  assert.equal(GUIDE_TEXTS.beforeStarting, 'শুরু করার আগে যা দেখবে');
  assert.equal(GUIDE_TEXTS.stepGuideHeading, 'ধাপে ধাপে গাইড');
  assert.equal(GUIDE_TEXTS.startStepGuide, 'ধাপে ধাপে গাইড শুরু করুন');
  assert.equal(GUIDE_TEXTS.nextStep, 'পরের ধাপ');
  assert.equal(GUIDE_TEXTS.prevStep, 'আগের ধাপ');
  assert.equal(GUIDE_TEXTS.closeGuide, 'গাইড বন্ধ করুন');
  assert.equal(GUIDE_TEXTS.simulationPracticeLabel, 'সিমুলেশনে অনুশীলন');
});

test('toBanglaDigits formats step counters accurately', () => {
  assert.equal(toBanglaDigits(1), '১');
  assert.equal(toBanglaDigits(8), '৮');
  assert.equal(toBanglaDigits(12), '১২');
  assert.equal(`ধাপ ${toBanglaDigits(1)}/${toBanglaDigits(8)}`, 'ধাপ ১/৮');
});

test('every ready experiment has a complete Instrument Guide and 8–10 real-lab steps', () => {
  const forbiddenUiTerms = [
    'ক্লিক',
    'বাটন',
    'স্লাইডার',
    'মাউস',
    'টাচ',
    'সিমুলেশন',
    'ডিজিটাল ল্যাব',
    'ওয়েবসাইট',
    'রিডিং যোগ করুন',
    'শুরু করুন',
  ];

  for (const exp of getReadyExperiments()) {
    if (exp.id === 'measuring-instruments') continue;
    const guide = getLearningGuide(exp.id);
    assert.ok(guide, `Missing learning guide for ${exp.id}`);
    assert.equal(guide, EXPERIMENT_LEARNING_GUIDES[exp.id]);
    assert.ok(guide.instruments.length >= 5, `Expected >= 5 instruments for ${exp.id}`);

    const validPartKeys = new Set(guide.instruments.map((item) => item.partKey));
    const seenIds = new Set<string>();
    for (const item of guide.instruments) {
      assert.ok(!seenIds.has(item.id), `Duplicate instrument id: ${item.id}`);
      seenIds.add(item.id);
      assert.ok(item.partKey.trim().length > 0);
      assert.ok(item.banglaName.trim().length > 0);
      assert.ok(item.englishName.trim().length > 0);
      assert.ok(item.whatItDoes.trim().length > 0);
      assert.ok(item.howToUse.trim().length > 0);
      assert.ok(item.commonMistakes.trim().length > 0);
      assert.ok(item.beforeStarting.trim().length > 0);
    }

    assert.ok(
      guide.steps.length >= 8 && guide.steps.length <= 10,
      `Expected 8–10 steps for ${exp.id}, got ${guide.steps.length}`
    );
    guide.steps.forEach((step, idx) => {
      assert.equal(step.stepNumber, idx + 1);
      assert.ok(step.title.trim().length > 0);
      assert.ok(step.instruction.trim().length > 0);
      for (const term of forbiddenUiTerms) {
        assert.ok(
          !step.title.includes(term) && !step.instruction.includes(term),
          `Step ${step.stepNumber} in ${exp.id} contains UI term "${term}"`
        );
      }
      if (step.simulationNote !== undefined) {
        assert.ok(step.simulationNote.trim().length > 0);
      }
      if (step.highlightPartKey) {
        assert.ok(
          validPartKeys.has(step.highlightPartKey),
          `Step ${step.stepNumber} in ${exp.id} references unknown partKey "${step.highlightPartKey}"`
        );
      }
    });
  }
});

test('all 4 Measuring Instruments tabs have complete guides and 8 real-lab steps', () => {
  const expectedLabels = [
    'স্লাইড ক্যালিপার্স (Slide Calipers)',
    'স্ক্রু গেজ (Screw Gauge)',
    'স্ফেরোমিটার (Spherometer)',
    'AVO মিটার (AVO Meter)',
  ];
  const forbiddenUiTerms = [
    'ক্লিক',
    'বাটন',
    'স্লাইডার',
    'মাউস',
    'টাচ',
    'সিমুলেশন',
    'ওয়েবসাইট',
    'রিডিং যোগ করুন',
  ];

  const tabs = Object.values(MEASURING_TABS);
  assert.deepEqual(tabs.map((t) => t.label), expectedLabels);

  for (const tab of tabs) {
    assert.ok(tab.precautions.length >= 4);
    assert.ok(tab.guide.instruments.length >= 4);
    assert.equal(tab.guide.steps.length, 8);
    const partKeys = new Set(tab.guide.instruments.map((i) => i.partKey));
    for (const step of tab.guide.steps) {
      for (const term of forbiddenUiTerms) {
        assert.ok(
          !step.title.includes(term) && !step.instruction.includes(term),
          `Step ${step.stepNumber} in ${tab.id} contains UI term "${term}"`
        );
      }
      if (step.highlightPartKey) {
        assert.ok(partKeys.has(step.highlightPartKey), `Unknown partKey ${step.highlightPartKey} in ${tab.id}`);
      }
    }
  }
});

