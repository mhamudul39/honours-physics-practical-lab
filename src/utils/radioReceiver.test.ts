import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeReceiverLiveState,
  computeReceiverResonanceKhz,
  computeReceiverSummary,
  createReceiverReading,
  validateReceiverReading,
} from './radioReceiver';

test('AM receiver resonance peaks at f0 = 1/(2*pi*sqrt(L*C)) and rolls off by -3 dB at f0 ± f0/(2Q)', () => {
  const f0 = computeReceiverResonanceKhz(200, 125); // ~1006.58 kHz
  assert.ok(Math.abs(f0 - 1006.58) < 0.05);

  const atPeak = computeReceiverLiveState({
    powerOn: true,
    benchId: 'coil-mw-a',
    tuningCapPf: 125,
    signalFreqKhz: f0,
  });
  // Nominal Q = 40 -> half-bandwidth ~ 12.58 kHz
  const atLow3dB = computeReceiverLiveState({
    powerOn: true,
    benchId: 'coil-mw-a',
    tuningCapPf: 125,
    signalFreqKhz: f0 - f0 / 80,
  });
  const atFarOff = computeReceiverLiveState({
    powerOn: true,
    benchId: 'coil-mw-a',
    tuningCapPf: 125,
    signalFreqKhz: f0 + 60,
  });

  assert.ok(atPeak.audioOutputMv > 790 && atPeak.audioOutputMv < 810);
  const ratio = atLow3dB.audioOutputMv / atPeak.audioOutputMv;
  assert.ok(Math.abs(ratio - Math.SQRT1_2) < 0.02, `Expected ~0.707 at -3 dB, got ${ratio}`);
  assert.ok(atFarOff.audioOutputMv < 200);
});

test('validateReceiverReading refuses power OFF, duplicates, and setup changes after recording', () => {
  const offLive = computeReceiverLiveState({
    powerOn: false,
    benchId: 'coil-mw-a',
    tuningCapPf: 125,
    signalFreqKhz: 1006,
  });
  assert.equal(validateReceiverReading(offLive, []).ok, false);

  const onLive = computeReceiverLiveState({
    powerOn: true,
    benchId: 'coil-mw-a',
    tuningCapPf: 125,
    signalFreqKhz: 1006,
  });
  assert.equal(validateReceiverReading(onLive, []).ok, true);
  const first = createReceiverReading(onLive);

  // Duplicate frequency refused
  assert.equal(validateReceiverReading(onLive, [first]).ok, false);

  // Changed tuning capacitor refused
  const changedCap = computeReceiverLiveState({
    powerOn: true,
    benchId: 'coil-mw-a',
    tuningCapPf: 220,
    signalFreqKhz: 950,
  });
  assert.equal(validateReceiverReading(changedCap, [first]).ok, false);
});

test('computeReceiverSummary locks until both -3 dB skirts are measured, extracts f0 and Q, and gates on setup change', () => {
  const freqs = [965, 994, 1006.6, 1019.2, 1050];
  const rows = freqs.map((f) =>
    createReceiverReading(
      computeReceiverLiveState({
        powerOn: true,
        benchId: 'coil-mw-a',
        tuningCapPf: 125,
        signalFreqKhz: f,
      })
    )
  );

  // First 2 rows stay locked
  const locked = computeReceiverSummary(rows.slice(0, 2), 'coil-mw-a', 125);
  assert.equal(locked.isUnlocked, false);
  assert.equal(locked.theoreticalF0Khz, null);
  assert.equal(locked.nominalQ, null);

  // Full 5-point sweep unlocks with accurate f0 and Q (~40)
  const unlocked = computeReceiverSummary(rows, 'coil-mw-a', 125);
  assert.equal(unlocked.isUnlocked, true);
  assert.ok(unlocked.measuredF0Khz !== null && Math.abs(unlocked.measuredF0Khz - 1006.6) < 0.5);
  assert.ok(unlocked.measuredQ !== null && Math.abs(unlocked.measuredQ - 40) < 3.5);
  assert.ok(unlocked.f0ErrorPct !== null && unlocked.f0ErrorPct < 1.0);

  // Changing C after recording keeps rows & Result visible and frozen under recorded setup
  const mismatched = computeReceiverSummary(rows, 'coil-mw-a', 220);
  assert.equal(mismatched.setupMismatch, true);
  assert.equal(mismatched.isUnlocked, true);
  assert.equal(mismatched.recordedCapPf, 125);
  assert.equal(mismatched.measuredQ, unlocked.measuredQ);
  assert.equal(mismatched.totalReadings, 5);
});
