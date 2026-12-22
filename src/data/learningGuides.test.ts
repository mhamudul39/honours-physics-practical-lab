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

test('GUIDE_TEXTS matches every English string cleanly with zero Bangla characters', () => {
  assert.equal(GUIDE_TEXTS.instrumentHeading, 'Instrument Guide');
  assert.equal(GUIDE_TEXTS.whatItDoes, 'What it does');
  assert.equal(GUIDE_TEXTS.howToUse, 'How to use it');
  assert.equal(GUIDE_TEXTS.commonMistakes, 'Common mistakes');
  assert.equal(GUIDE_TEXTS.beforeStarting, 'Before starting');
  assert.equal(GUIDE_TEXTS.stepGuideHeading, 'Step-by-Step Guide');
  assert.equal(GUIDE_TEXTS.startStepGuide, 'Start Step-by-Step Guide');
  assert.equal(GUIDE_TEXTS.nextStep, 'Next Step');
  assert.equal(GUIDE_TEXTS.prevStep, 'Previous Step');
  assert.equal(GUIDE_TEXTS.closeGuide, 'Close Guide');
  assert.equal(GUIDE_TEXTS.simulationPracticeLabel, 'Try in simulation');
});

test('toBanglaDigits returns plain ASCII digits in English mode', () => {
  assert.equal(toBanglaDigits(1), '1');
  assert.equal(toBanglaDigits(8), '8');
  assert.equal(toBanglaDigits(12), '12');
  assert.equal(`Step ${toBanglaDigits(1)}/${toBanglaDigits(8)}`, 'Step 1/8');
});

test('every ready experiment has a complete English Instrument Guide and 8–10 real-lab steps', () => {
  const banglaRegex = /[\u0980-\u09FF]/;
  const forbiddenUiTerms = ['click the button', 'slider', 'website', 'browser'];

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
      assert.ok(item.englishName.trim().length > 0);
      assert.ok(item.whatItDoes.trim().length > 0);
      assert.ok(item.howToUse.trim().length > 0);
      assert.ok(item.commonMistakes.trim().length > 0);
      assert.ok(item.beforeStarting.trim().length > 0);
      assert.doesNotMatch(item.englishName, banglaRegex);
      assert.doesNotMatch(item.whatItDoes, banglaRegex);
      assert.doesNotMatch(item.howToUse, banglaRegex);
      assert.doesNotMatch(item.commonMistakes, banglaRegex);
      assert.doesNotMatch(item.beforeStarting, banglaRegex);
    }

    assert.ok(
      guide.steps.length >= 8 && guide.steps.length <= 10,
      `Expected 8–10 steps for ${exp.id}, got ${guide.steps.length}`
    );
    guide.steps.forEach((step, idx) => {
      assert.equal(step.stepNumber, idx + 1);
      assert.ok(step.title.trim().length > 0);
      assert.ok(step.instruction.trim().length > 0);
      assert.doesNotMatch(step.title, banglaRegex);
      assert.doesNotMatch(step.instruction, banglaRegex);
      for (const term of forbiddenUiTerms) {
        assert.ok(
          !step.title.toLowerCase().includes(term) &&
            !step.instruction.toLowerCase().includes(term),
          `Step ${step.stepNumber} in ${exp.id} contains UI term "${term}"`
        );
      }
      if (step.simulationNote !== undefined) {
        assert.ok(step.simulationNote.trim().length > 0);
        assert.doesNotMatch(step.simulationNote, banglaRegex);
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

test('all 4 Measuring Instruments tabs have complete English guides and 8 real-lab steps', () => {
  const banglaRegex = /[\u0980-\u09FF]/;
  const expectedLabels = [
    'Slide Calipers',
    'Screw Gauge',
    'Spherometer',
    'AVO Meter',
  ];

  const tabs = Object.values(MEASURING_TABS);
  assert.deepEqual(tabs.map((t) => t.label), expectedLabels);

  for (const tab of tabs) {
    assert.ok(tab.precautions.length >= 4);
    assert.ok(tab.guide.instruments.length >= 4);
    assert.equal(tab.guide.steps.length, 8);
    const partKeys = new Set(tab.guide.instruments.map((i) => i.partKey));
    for (const step of tab.guide.steps) {
      assert.doesNotMatch(step.title, banglaRegex);
      assert.doesNotMatch(step.instruction, banglaRegex);
      if (step.highlightPartKey) {
        assert.ok(partKeys.has(step.highlightPartKey), `Unknown partKey ${step.highlightPartKey} in ${tab.id}`);
      }
    }
  }
});

