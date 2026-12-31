import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeStepHeading,
  parseSummaryLine,
  splitExpressionIntoLines,
  splitSummaryLines,
  tokenizeMathLineForWrap,
} from './calculationFormat';

test('normalizeStepHeading cleans Reading #N into Reading N while preserving other titles', () => {
  assert.equal(normalizeStepHeading('Reading #1 (m = 1.0 kg)'), 'Reading 1 (m = 1.0 kg)');
  assert.equal(normalizeStepHeading('Reading #12 (R_h = 20 Ω)'), 'Reading 12 (R_h = 20 Ω)');
  assert.equal(
    normalizeStepHeading('1. Convert Wavelength to Photon Energy'),
    '1. Convert Wavelength to Photon Energy'
  );
});

test('splitExpressionIntoLines separates compound middle-dot equations, newlines, and prose lead-ins', () => {
  const flywheelExpr =
    'n₁ = h/(2πr) = 1/(2π×0.015) = 10.61 · I = 1.0 × (0.015)² × (9.81×7.43² / (2×1) − 1) × [29.9 / (10.61 + 29.9)]';
  assert.deepEqual(splitExpressionIntoLines(flywheelExpr), [
    'n₁ = h/(2πr) = 1/(2π×0.015) = 10.61',
    'I = 1.0 × (0.015)² × (9.81×7.43² / (2×1) − 1) × [29.9 / (10.61 + 29.9)]',
  ]);

  // Multiplication dots like `−2000 · k_B · m` must NOT be split
  const multDot = 'E_g = −2000 · k_B · m = −2000 × 8.6173e-5 × (−4.1200)';
  assert.deepEqual(splitExpressionIntoLines(multDot), [multDot]);

  // Prose lead-in followed by equation splits cleanly
  const taucExpr =
    'For ZnO, accepted Eg = 3.37 eV. % Error = |3.34 − 3.37| / 3.37 × 100%';
  assert.deepEqual(splitExpressionIntoLines(taucExpr), [
    'For ZnO, accepted Eg = 3.37 eV.',
    '% Error = |3.34 − 3.37| / 3.37 × 100%',
  ]);
});

test('tokenizeMathLineForWrap breaks only at binary operators and never inside numbers, brackets, or formula tokens', () => {
  const line =
    'I = 1.0 × (0.015)² × (9.81 × 7.43² / (2 × 1) − 1) × [29.9 / (10.61 + 29.9)]';
  const chunks = tokenizeMathLineForWrap(line);
  assert.deepEqual(chunks, [
    'I',
    '= 1.0',
    '× (0.015)²',
    '× (9.81 × 7.43² / (2 × 1) − 1)',
    '× [29.9 / (10.61 + 29.9)]',
  ]);

  // Preserves braced subscripts, superscripts, and e-notation intact
  const sciLine = 'E_g = −2000 × 8.6173e-5 × (−4.1200) + V_{p,n+1} × e^(-mu x)';
  const sciChunks = tokenizeMathLineForWrap(sciLine);
  assert.ok(sciChunks.some((c) => c.includes('8.6173e-5')));
  assert.ok(sciChunks.some((c) => c.includes('V_{p,n+1}')));
  assert.ok(sciChunks.some((c) => c.includes('e^(-mu x)')));

  // Very long bracketed sum breaks inside at `+` without splitting any individual number
  const longSum =
    'Mean I = (0.04480 + 0.04512 + 0.04495 + 0.04501 + 0.04478 + 0.04490) / 6 = 0.04493 kg·m²';
  const sumChunks = tokenizeMathLineForWrap(longSum);
  assert.ok(sumChunks.length >= 6);
  assert.ok(sumChunks.some((c) => c.includes('(0.04480')));
  assert.ok(sumChunks.some((c) => c.includes('+ 0.04490)')));
  assert.ok(sumChunks.some((c) => c === '/ 6'));
});

test('splitSummaryLines puts Mean, Standard, and Percentage Error on separate lines', () => {
  const input = [
    'Mean Resistance (R = V / I): 10.02 Ω across 4 distinct readings',
    'Standard Resistance R₀ = 10.00 Ω  ·  Percentage Error = 0.20%',
  ];
  assert.deepEqual(splitSummaryLines(input), [
    'Mean Resistance (R = V / I): 10.02 Ω across 4 distinct readings',
    'Standard Resistance R₀ = 10.00 Ω',
    'Percentage Error = 0.20%',
  ]);
});

test('parseSummaryLine extracts label, substitution body, and bold final value cleanly', () => {
  const parsedMean = parseSummaryLine(
    'Mean I = (0.04480 + 0.04510 + 0.04490) / 3 = 0.04493 kg·m²'
  );
  assert.equal(parsedMean.label, 'Mean I');
  assert.equal(parsedMean.body, '= (0.04480 + 0.04510 + 0.04490) / 3');
  assert.equal(parsedMean.finalValue, '= 0.04493 kg·m²');

  const parsedFlywheelErr = parseSummaryLine(
    'Percentage Error (vs standard reference I₀ = 0.045 kg·m²) = |0.04493 − 0.045| / 0.045 × 100 = 0.16%'
  );
  assert.equal(parsedFlywheelErr.label, 'Percentage Error (vs standard reference I₀ = 0.045 kg·m²)');
  assert.equal(parsedFlywheelErr.body, '= |0.04493 − 0.045| / 0.045 × 100');
  assert.equal(parsedFlywheelErr.finalValue, '= 0.16%');

  const parsedOhmSlope = parseSummaryLine(
    'V vs I Graph Slope through Origin (R = ΔV / ΔI): 10.00 Ω (Linearity R² = 1.0000)'
  );
  assert.equal(parsedOhmSlope.label, 'V vs I Graph Slope through Origin (R = ΔV / ΔI)');
  assert.equal(parsedOhmSlope.separator, ':');
  assert.equal(parsedOhmSlope.body, '');
  assert.equal(parsedOhmSlope.finalValue, '10.00 Ω (Linearity R² = 1.0000)');

  const parsedProse = parseSummaryLine(
    'From 10 baseline-corrected UV-Visible absorbance readings of the Zinc Oxide (ZnO) Thin Film (thickness t = 400 nm), extrapolating yields Eg = 3.30 eV.'
  );
  assert.equal(parsedProse.label, null);
  assert.equal(parsedProse.finalValue, null);

  const parsedSimple = parseSummaryLine('Percentage Error = 0.20%');
  assert.equal(parsedSimple.label, 'Percentage Error');
  assert.equal(parsedSimple.separator, '=');
  assert.equal(parsedSimple.finalValue, '0.20%');
});
