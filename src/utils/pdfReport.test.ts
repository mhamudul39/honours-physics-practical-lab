import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PDF_CONTENT_HEIGHT_MM,
  PDF_CONTENT_WIDTH_MM,
  PDF_MAX_PAGE_HEIGHT_PX,
  buildPdfFilename,
  consolidateOrphanFinalPage,
  paginateBlocks,
} from './pdfReport';

test('buildPdfFilename formats experiment slug to <slug>-lab-report.pdf cleanly', () => {
  assert.equal(buildPdfFilename('meter-bridge'), 'meter-bridge-lab-report.pdf');
  assert.equal(buildPdfFilename('flywheel'), 'flywheel-lab-report.pdf');
  assert.equal(buildPdfFilename('/Compound-Pendulum/'), 'compound-pendulum-lab-report.pdf');
  assert.equal(buildPdfFilename('  measuring_instruments  '), 'measuring-instruments-lab-report.pdf');
  assert.equal(buildPdfFilename(''), 'physics-lab-report.pdf');
});

test('paginateBlocks groups blocks onto A4 pages without splitting blocks or dropping any index', () => {
  assert.deepEqual(paginateBlocks([], 1000, 16), []);
  assert.deepEqual(paginateBlocks([200, 300, 400], 1000, 16), [[0, 1, 2]]);

  // 400 + 16 + 400 = 816 <= 1000; adding 300 would be 1132 > 1000 -> starts page 2
  assert.deepEqual(paginateBlocks([400, 400, 300, 500], 1000, 16), [
    [0, 1],
    [2, 3],
  ]);

  // Oversized single block gets its own page and never drops subsequent blocks
  assert.deepEqual(paginateBlocks([300, 1400, 250], 1000, 16), [[0], [1], [2]]);
});

test('consolidateOrphanFinalPage merges a lone tiny trailing block onto the previous page', () => {
  // Page 1 has 4 blocks totaling ~965px, Page 2 has only a 65px signatures footer
  const heights = [240, 240, 240, 210, 65];
  const pages = paginateBlocks(heights, 1000, 12);
  assert.deepEqual(pages, [[0, 1, 2, 3], [4]]);

  const plans = consolidateOrphanFinalPage(pages, heights, 1000, 12, 7);
  assert.equal(plans.length, 1);
  assert.deepEqual(plans[0].indices, [0, 1, 2, 3, 4]);
  assert.equal(plans[0].gapPx, 7);

  // Substantial final page (>24% of page) is NOT merged
  const substantialHeights = [480, 480, 420];
  const substantialPages = paginateBlocks(substantialHeights, 1000, 12);
  const substantialPlans = consolidateOrphanFinalPage(substantialPages, substantialHeights, 1000, 12, 7);
  assert.equal(substantialPlans.length, 2);
});

test('A4 content geometry constants maintain portrait aspect ratio', () => {
  assert.equal(PDF_CONTENT_WIDTH_MM, 184);
  assert.equal(PDF_CONTENT_HEIGHT_MM, 275);
  assert.ok(PDF_MAX_PAGE_HEIGHT_PX > 1050 && PDF_MAX_PAGE_HEIGHT_PX < 1200);
});
