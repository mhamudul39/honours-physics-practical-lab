import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SEQ_FF_TEXTS = {
  pageTitle: 'Sequential Logic and Flip-Flops',
  objective:
    'To verify the truth tables, characteristic equations, edge-triggered clocking behaviour, and active-LOW asynchronous Preset (PRE\') and Clear (CLR\') overrides of SR, D (IC 7474), JK (IC 7476), and T flip-flops, and to observe live digital timing waveforms where Q changes strictly on active clock edges.',
  formulaSummary:
    "D: Q_next = D  |  JK: Q_next = J·Q' + K'·Q  |  T: Q_next = T ⊕ Q  |  SR: S = R = 1 Forbidden",
} as const;

export const SEQ_FF_PRECAUTIONS: string[] = [
  'Connect +5.0 V DC V_CC and GND carefully to the correct power pins of IC 7474 (pin 14 V_CC, pin 7 GND) and IC 7476 (pin 5 V_CC, pin 13 GND) with supply switched OFF.',
  'Keep both active-LOW asynchronous inputs PRE\' and CLR\' tied HIGH (+5 V / logic 1) during normal synchronous clocked testing so they do not override the clock.',
  'Never assert PRE\' = 0 and CLR\' = 0 simultaneously, as this creates a forbidden asynchronous conflict driving both Q and Q\' HIGH.',
  'In the clocked SR flip-flop, recognize S = 1, R = 1 as an invalid/forbidden condition whose output becomes unpredictable once the clock returns LOW.',
  'Use a clean debounced manual clock pulser (monostable/SR debounce switch) so each press produces exactly one active clock edge rather than multiple contact bounces.',
  'Verify that Q and Q\' remain exact logic complements during every valid synchronous and asynchronous state before recording the truth-table row.',
];

export const SEQ_FF_REPORT: LabReportContent = {
  objective: SEQ_FF_TEXTS.objective,
  theory: [
    'Unlike combinational gates whose outputs depend solely on current inputs, sequential circuits store binary state in bistable memory elements called flip-flops. Edge-triggered flip-flops sample their synchronous control inputs strictly at an active clock transition—rising edge (↑) for IC 7474 D flip-flops and falling edge (↓) for IC 7476 JK flip-flops.',
    'Each flip-flop is completely described by its characteristic equation: D flip-flop Q_next = D; JK flip-flop Q_next = J·Q\' + K\'·Q (eliminating the SR forbidden state by toggling when J = K = 1); T flip-flop Q_next = T ⊕ Q (constructed by tying J = K = T); and SR flip-flop Q_next = S + R\'·Q with S = R = 1 forbidden.',
    'Asynchronous active-LOW Preset (PRE\') and Clear (CLR\') pins bypass the clock to force Q = 1 (PRE\' = 0, CLR\' = 1) or Q = 0 (PRE\' = 1, CLR\' = 0) immediately, allowing deterministic initialization of registers and counters.',
  ],
  formula:
    "SR: Q_next = S + R'·Q (S·R = 0)  |  D: Q_next = D  |  JK: Q_next = J·Q' + K'·Q  |  T: Q_next = T ⊕ Q",
  apparatus: [
    'Digital IC Trainer Board with regulated +5 V DC supply, debounced manual clock pulser, logic switches, and LED monitors',
    'IC 7474 (Dual Positive-Edge-Triggered D Flip-Flop with active-LOW PRE\' and CLR\')',
    'IC 7476 (Dual Negative-Edge-Triggered JK Flip-Flop with active-LOW PRE\' and CLR\') and clocked SR gate circuit',
    'Patch cords and digital logic probe / oscilloscope for timing waveform observation',
  ],
  procedure: [
    'Confirm the digital trainer +5 V DC power supply is switched OFF. Place the selected flip-flop IC firmly on the breadboard and wire V_CC, GND, synchronous inputs, active-LOW PRE\'/CLR\', debounced clock, and Q / Q\' LED monitors.',
    'Switch +5 V DC Power ON. Set PRE\' = 1 and CLR\' = 1 (both inactive) to enable synchronous clocked operation.',
    'Initialize Q to a known starting state (0 or 1) using a brief CLR\' = 0 or PRE\' = 0 pulse, then return both async inputs to 1.',
    'Set a test input combination on the logic switches (e.g., J=1, K=0 or D=1). Observe that Q does NOT change until the active clock edge arrives.',
    'Press the debounced Manual Clock Pulser to apply one active clock edge, verify Q_next and Q\'_next on the LEDs and timing diagram, and record the verified transition row.',
    'Repeat for at least 3 distinct input/state combinations (including J=K=1 toggle on JK, S=R=1 forbidden check on SR, and active-LOW PRE\'/CLR\' overrides), then switch +5 V Power OFF.',
  ],
  discussion: [
    'Every synchronous transition occurred strictly on the active clock edge (↑ for D/SR, ↓ for JK/T), confirming edge-triggered immunity to input changes between clock edges.',
    'Active-LOW PRE\' and CLR\' overrides immediately forced Q = 1 or Q = 0 regardless of clock state, while the JK flip-flop resolved the SR S = R = 1 forbidden state into a clean toggle mode.',
  ],
  precautions: SEQ_FF_PRECAUTIONS,
};

export const SEQ_FF_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the fundamental difference between a latch and an edge-triggered flip-flop?',
    answer:
      'A latch is level-sensitive and passes input changes to Q throughout the entire time its enable signal is active, whereas an edge-triggered flip-flop samples inputs and updates Q only at the instant of a rising (↑) or falling (↓) clock edge.',
  },
  {
    id: 2,
    question: 'Why is S = 1, R = 1 called the forbidden or invalid state in an SR flip-flop?',
    answer:
      'When S = 1 and R = 1 simultaneously, the cross-coupled gates force Q and Q\' to the same logic level (violating Q\' = NOT Q), and when the clock or inputs return to 0 the final latched state becomes unpredictable (race condition).',
  },
  {
    id: 3,
    question: 'How does the JK flip-flop overcome the forbidden state of the SR flip-flop?',
    answer:
      'Cross-coupled feedback from Q and Q\' to the input steering gates ensures that when J = 1 and K = 1, only one gate is enabled at a time, cleanly toggling the output to Q_next = Q\' on each active clock edge.',
  },
  {
    id: 4,
    question: 'How do you convert a JK flip-flop (IC 7476) into a T (Toggle) flip-flop?',
    answer:
      'Tie the J and K inputs together and label the common terminal T. When T = 0 (J=K=0) the flip-flop holds its state; when T = 1 (J=K=1) it toggles on every active clock edge (Q_next = T ⊕ Q).',
  },
  {
    id: 5,
    question: 'Why are the Preset (PRE\') and Clear (CLR\') pins on IC 7474 and IC 7476 called asynchronous active-LOW inputs?',
    answer:
      'They are asynchronous because they force Q = 1 (PRE\' = 0) or Q = 0 (CLR\' = 0) immediately without waiting for a clock edge, and active-LOW because logic 0 activates them while logic 1 disables them.',
  },
  {
    id: 6,
    question: 'What happens if both PRE\' = 0 and CLR\' = 0 are applied simultaneously to IC 7474 or 7476?',
    answer:
      'It produces an invalid asynchronous conflict in which both Q and Q\' are forced HIGH simultaneously; once released, the resulting state depends on which input rises last.',
  },
  {
    id: 7,
    question: 'What is the race-around condition in a level-triggered JK flip-flop, and how does an edge-triggered or master-slave IC 7476 prevent it?',
    answer:
      'If J = K = 1 and the clock pulse width exceeds the gate propagation delay in a level-triggered JK latch, Q toggles repeatedly within one pulse. Edge-triggered and master-slave designs allow at most one state transition per clock cycle.',
  },
  {
    id: 8,
    question: 'What are setup time (t_su) and hold time (t_h) for a clocked flip-flop?',
    answer:
      'Setup time t_su is the minimum interval before the active clock edge during which synchronous inputs (D, J, K) must remain stable; hold time t_h is the minimum interval after the active clock edge during which they must stay unchanged to avoid metastability.',
  },
];
