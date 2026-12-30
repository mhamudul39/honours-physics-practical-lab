import type { ExperimentLearningGuide } from '../guideShared';

const digitalCountersGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'cnt-ic-stage',
      partKey: 'counterStages',
      banglaName: 'Counter IC Stages (7493 / 7490 / Sync JK)',
      englishName: 'Counter IC Stages (7493 / 7490 / Sync JK)',
      whatItDoes:
        'Cascades n flip-flops (either ripple-clocked as in IC 7493/7490 or common-clock synchronous JK stages with AND steering logic) plus modulus reset decoding to count from 0 to N − 1.',
      howToUse:
        'Select a counter design (Mod-16 Ripple, Mod-10 Decade, Mod-6 Ripple, 4-bit Sync JK, or Mod-12 Sync JK) and step through a full cycle to verify the wrap-around from N − 1 to 0.',
      commonMistakes:
        'Forgetting to cascade Q_A into CKB on IC 7490/7493 or leaving reset inputs floating HIGH.',
      beforeStarting:
        'Confirm trainer +5 V DC Power starts OFF before inspecting IC power and reset wiring.',
    },
    {
      id: 'cnt-clock-gen',
      partKey: 'clockSource',
      banglaName: 'Clock Generator & Single-Step Pulser',
      englishName: 'Clock Generator & Single-Step Pulser',
      whatItDoes:
        'Supplies either a fixed reference frequency f_clock (10–500 kHz) for verifying frequency division f_out = f_clock / N or clean single-step clock pulses for tracing every binary state.',
      howToUse:
        'Choose one constant bench clock f_clock for the session, then use +1 Clock Pulse or Run Full Cycle (N pulses) to verify every state and wrap-around.',
      commonMistakes:
        'Changing f_clock mid-session without clearing the observation table, which mixes frequency-division comparisons.',
      beforeStarting:
        'Keep f_clock constant while comparing multiple Mod-N counter circuits.',
    },
    {
      id: 'cnt-display',
      partKey: 'outputDisplay',
      banglaName: '7-Segment Decimal Display, Q_3..Q_0 LEDs & Delay Meter',
      englishName: '7-Segment Decimal Display, Q_3..Q_0 LEDs & Delay Meter',
      whatItDoes:
        'Displays the live decimal count, 4-bit binary outputs Q_3 Q_2 Q_1 Q_0, divided output frequency f_out, and total worst-case propagation delay (n × t_pd ripple vs 1 × t_pd synchronous).',
      howToUse:
        'Watch the binary LEDs increment from 0000 to max count and wrap cleanly back to 0000, then compare f_out against f_clock / N.',
      commonMistakes:
        'Reading Q_0 as the MSB instead of the LSB (Q_0 toggles at f_clock / 2, while the highest active output divides by N).',
      beforeStarting:
        'Press Reset to 0 before starting a full modulus verification cycle.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Confirm trainer starts OFF and choose bench clock f_clock',
      instruction:
        'Verify the digital IC trainer starts in Power OFF standby, select a constant reference clock frequency f_clock (e.g., 100 kHz), and switch +5 V DC Power ON.',
      highlightPartKey: 'clockSource',
    },
    {
      stepNumber: 2,
      title: 'Select a counter architecture and initialize to 0000',
      instruction:
        'Mount your first counter circuit (for example 4-Bit Ripple IC 7493, Mod-10 Decade IC 7490, or 4-Bit Synchronous JK) and confirm the count starts at 0000 (decimal 0).',
      highlightPartKey: 'counterStages',
    },
    {
      stepNumber: 3,
      title: 'Step clock pulses and verify exact modulus wrap-around',
      instruction:
        'Apply single clock pulses or run a full cycle of N pulses to confirm the counter steps from 0 up to N − 1 and wraps cleanly back to 0000.',
      highlightPartKey: 'outputDisplay',
    },
    {
      stepNumber: 4,
      title: 'Inspect timing waveforms, f_out = f_clock / N, and propagation delay',
      instruction:
        'Examine the digital timing diagram (CLK, Q_0..Q_3) and Count vs Clock Pulse graph. Verify f_out = f_clock / N and compare ripple delay (n × t_pd) against synchronous delay (1 × t_pd).',
      highlightPartKey: 'outputDisplay',
    },
    {
      stepNumber: 5,
      title: 'Record at least 3 distinct counter designs in the table',
      instruction:
        'Record the verified counter row into the observation table, then switch to at least two more counter architectures (e.g., Mod-10 Decade and Synchronous 4-Bit JK) at the same f_clock and record each.',
      highlightPartKey: 'counterStages',
    },
    {
      stepNumber: 6,
      title: 'Review calculation, speed comparison Result, and power OFF',
      instruction:
        'Inspect the step-by-step frequency-division and f_max calculations and Result summary, then switch trainer +5 V Power OFF.',
      highlightPartKey: 'clockSource',
    },
  ],
};

export default digitalCountersGuide;
