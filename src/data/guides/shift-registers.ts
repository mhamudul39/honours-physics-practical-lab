import type { ExperimentLearningGuide } from '../guideShared';

const shiftRegistersGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sr-chain',
      partKey: 'registerChain',
      banglaName: '4-Bit Shift Register IC Chain (7495 / 74164 / 74165)',
      englishName: '4-Bit Shift Register IC Chain (7495 / 74164 / 74165)',
      whatItDoes:
        'Connects four common-clock D flip-flop stages (FF 0 to FF 3) with mode-dependent serial/parallel data entry, parallel readout taps, and optional Ring (Q_3 → D_0) or Johnson (Q\'_3 → D_0) feedback paths.',
      howToUse:
        'Select one of the 6 shift-register modes, set your 4-bit data word (e.g., 1011), and apply clock pulses to trace how each bit shifts across Q_0 → Q_1 → Q_2 → Q_3.',
      commonMistakes:
        'Forgetting to clear the register before a SISO/SIPO/Johnson run or forgetting to seed 1000 for a Ring counter.',
      beforeStarting:
        'Confirm trainer +5.0 V DC Power starts OFF before checking mode wiring.',
    },
    {
      id: 'sr-controls',
      partKey: 'inputBank',
      banglaName: '4-Bit Data Word Switches & Clock Pulser',
      englishName: '4-Bit Data Word Switches & Clock Pulser',
      whatItDoes:
        'Sets the 4-bit binary word (D_3 D_2 D_1 D_0) and reference clock frequency f_clock (1–1000 kHz), and applies clean debounced clock edges.',
      howToUse:
        'Keep the 4-bit data word and f_clock constant while comparing transfer latency across SISO, SIPO, PISO, PIPO, Ring, and Johnson modes.',
      commonMistakes:
        'Changing the test word mid-table without clearing previous observations.',
      beforeStarting:
        'Choose your 4-bit word (e.g., 1011) and clock frequency before recording the first state.',
    },
    {
      id: 'sr-leds',
      partKey: 'outputLeds',
      banglaName: 'Parallel Output LEDs (Q_0 – Q_3) & Serial Output Monitor',
      englishName: 'Parallel Output LEDs (Q_0 – Q_3) & Serial Output Monitor',
      whatItDoes:
        'Displays live binary contents across all 4 flip-flops, the serial output bit at Q_3, decimal equivalent, and elapsed transfer time t_transfer = pulses / f_clock.',
      howToUse:
        'Watch how many clock pulses elapse before the full 4-bit word appears on the parallel LEDs and emerges at the serial output Q_3.',
      commonMistakes:
        'Confusing the initial cleared state (Pulse 0) with the first clocked shift (Pulse 1).',
      beforeStarting:
        'Switch +5 V DC Power ON to energise the LED monitors.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Verify trainer starts OFF, set 4-bit word and clock f_clock',
      instruction:
        'Confirm the IC trainer starts in Power OFF standby. Set the 4-bit data switches (e.g., 1011) and bench clock frequency f_clock (e.g., 100 kHz), then switch +5 V Power ON.',
      highlightPartKey: 'inputBank',
    },
    {
      stepNumber: 2,
      title: 'Test SISO mode (IC 7495) pulse-by-pulse',
      instruction:
        'Select SISO mode, clear to 0000, and apply clock pulses one-by-one. Observe that 4 pulses load the word (delay = n = 4 clocks) and 7 pulses shift all 4 bits out at Q_3.',
      highlightPartKey: 'registerChain',
    },
    {
      stepNumber: 3,
      title: 'Test SIPO (IC 74164), PISO (IC 74165), and PIPO modes',
      instruction:
        'Switch across SIPO (4 pulses to parallel-ready), PISO (1 parallel load + 3 serial shifts), and PIPO (1-pulse parallel transfer), comparing serial vs parallel latency.',
      highlightPartKey: 'outputLeds',
    },
    {
      stepNumber: 4,
      title: 'Verify Ring (n = 4 states) and Johnson (2n = 8 states) counters',
      instruction:
        'Select Ring mode (Q_3 → D_0 from seed 1000) to verify 4 circulating states, then Johnson mode (Q\'_3 → D_0 from 0000) to verify 8 twisted-ring states.',
      highlightPartKey: 'registerChain',
    },
    {
      stepNumber: 5,
      title: 'Record pulse states across at least 3 shift-register modes',
      instruction:
        'Record verified shift states into the observation table across at least 3 modes so pulse-by-pulse accuracy and transfer times are documented.',
      highlightPartKey: 'outputLeds',
    },
    {
      stepNumber: 6,
      title: 'Inspect timing diagram, decimal step graph, and Result',
      instruction:
        'Check that Q_0 – Q_3 change strictly on clock edges on the timing diagram, review the verified match percentage in Result, and switch +5 V Power OFF.',
      highlightPartKey: 'outputLeds',
    },
  ],
};

export default shiftRegistersGuide;
