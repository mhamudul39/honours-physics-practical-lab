import type { ExperimentLearningGuide } from '../guideShared';

const sequentialLogicFlipFlopsGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'ff-ic-block',
      partKey: 'flipFlopIC',
      banglaName: 'Flip-Flop IC Package (7474 / 7476 / SR)',
      englishName: 'Flip-Flop IC Package (7474 / 7476 / SR)',
      whatItDoes:
        'Implements a clocked bistable memory element (SR, D IC 7474, JK IC 7476, or T flip-flop) with synchronous data inputs, clock trigger pin, active-LOW PRE\' and CLR\' overrides, and complementary outputs Q and Q\'.',
      howToUse:
        'Select the flip-flop architecture on the trainer board, keep PRE\' = 1 and CLR\' = 1 for clocked operation, set input switches, and trigger a single clock edge.',
      commonMistakes:
        'Expecting Q to change immediately when toggling J, K, or D switches before applying a clock pulse, or leaving PRE\'/CLR\' grounded at 0.',
      beforeStarting:
        'Confirm the trainer +5 V DC supply starts OFF before checking pin wiring.',
    },
    {
      id: 'ff-clock-pulser',
      partKey: 'clockPulser',
      banglaName: 'Debounced Manual Clock & Async PRE\'/CLR\' Switches',
      englishName: 'Debounced Manual Clock & Async PRE\'/CLR\' Switches',
      whatItDoes:
        'Generates a clean bounce-free rising (↑) or falling (↓) clock edge for synchronous state capture and provides direct active-LOW PRE\' (set Q=1) and CLR\' (clear Q=0) overrides.',
      howToUse:
        'Set synchronous inputs first, then press Apply Clock Edge once to step the flip-flop and append one cycle to the timing waveform.',
      commonMistakes:
        'Activating PRE\' = 0 and CLR\' = 0 at the same time, creating a forbidden asynchronous conflict.',
      beforeStarting:
        'Verify PRE\' = 1 and CLR\' = 1 before starting normal synchronous truth-table tests.',
    },
    {
      id: 'ff-led-monitor',
      partKey: 'outputLeds',
      banglaName: 'Output State LEDs (Q & Q\') and Timing Scope',
      englishName: 'Output State LEDs (Q & Q\') and Timing Scope',
      whatItDoes:
        'Indicates live logic levels of Q and Q\' (showing red conflict warning on forbidden states) and records every clock edge onto the multi-track digital timing diagram.',
      howToUse:
        'Check that Q and Q\' are exact complements after every valid clock pulse and verify that transitions align strictly with active clock edges.',
      commonMistakes:
        'Recording the same (inputs, Q_now) row twice instead of testing new input/state combinations.',
      beforeStarting:
        'Switch +5 V DC Power ON so LED monitors energise from standby.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Confirm trainer +5 V supply starts OFF, then switch ON',
      instruction:
        'Inspect the IC trainer board in Power OFF standby, select your flip-flop type (SR, D 7474, JK 7476, or T), and switch +5 V DC Power ON.',
      highlightPartKey: 'flipFlopIC',
    },
    {
      stepNumber: 2,
      title: 'Check active-LOW PRE\' and CLR\' overrides',
      instruction:
        'Verify that setting CLR\' = 0 immediately forces Q = 0 and PRE\' = 0 forces Q = 1 without a clock pulse, then set both PRE\' = 1 and CLR\' = 1 for synchronous clocked tests.',
      highlightPartKey: 'clockPulser',
    },
    {
      stepNumber: 3,
      title: 'Configure synchronous inputs before the clock edge',
      instruction:
        'Set the input switches (S/R, D, J/K, or T). Notice that Q remains latched at its previous value until the active clock edge arrives.',
      highlightPartKey: 'flipFlopIC',
    },
    {
      stepNumber: 4,
      title: 'Apply one active clock edge and observe Q / Q\' LEDs',
      instruction:
        'Press Apply Clock Edge once, check the new Q and Q\' LEDs against the characteristic equation (including forbidden S=R=1 on SR or toggle J=K=1 on JK), and inspect the timing waveform.',
      highlightPartKey: 'outputLeds',
    },
    {
      stepNumber: 5,
      title: 'Record at least 3 distinct truth-table transitions',
      instruction:
        'Record the verified transition row into the observation table and repeat for at least 3 distinct input/state combinations so all key modes (Hold, Set, Reset, Toggle/Forbidden) are verified.',
      highlightPartKey: 'outputLeds',
    },
    {
      stepNumber: 6,
      title: 'Inspect timing diagram and truth-table verification Result',
      instruction:
        'Verify on the live digital timing diagram that Q changes strictly on active clock edges, review the Result summary, and switch +5 V Power OFF.',
      highlightPartKey: 'outputLeds',
    },
  ],
};

export default sequentialLogicFlipFlopsGuide;
