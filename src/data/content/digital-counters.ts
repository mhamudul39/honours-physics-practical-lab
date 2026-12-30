import type { LabReportContent, VivaItem } from '../sharedTexts';

export const COUNTERS_TEXTS = {
  pageTitle: 'Counters',
  objective:
    'To design, wire, and verify asynchronous ripple counters (IC 7493 Mod-16 and Mod-6), a BCD Mod-10 decade counter (IC 7490), and synchronous parallel-clocked JK counters (4-bit Mod-16 and Mod-12), confirming exact modulus wrap-around, frequency division f_out = f_clock / N, and total propagation delay (n × t_pd ripple vs 1 × t_pd synchronous).',
  formulaSummary:
    'States: 2^n ≥ N  |  Frequency Division: f_out = f_clock / N  |  Delay: t_ripple = n·t_pd vs t_sync = 1·t_pd',
} as const;

export const COUNTERS_PRECAUTIONS: string[] = [
  'Check IC pinouts carefully before switching +5.0 V DC Power ON: IC 7490 and IC 7493 use non-standard power pins (pin 5 = V_CC, pin 10 = GND), unlike standard 7400-series corner pins.',
  'For IC 7490 and IC 7493 in 4-bit operation, connect Q_A (pin 12) externally to the second clock input CKB (pin 1) so the divide-by-2 and divide-by-5/8 stages cascade properly.',
  'Tie unused asynchronous reset pins (R_01, R_02, R_91, R_92) to GND during normal counting; leaving them floating in TTL causes erratic premature resets.',
  'Keep the bench clock generator frequency f_clock constant across all recorded counter designs so frequency division f_out = f_clock / N can be compared directly.',
  'Step through at least one full modulus cycle (N clock pulses) to verify clean wrap-around from max count (N − 1) back to 0000 with no unwanted lockout states.',
  'Note that ripple counters exhibit cumulative stage-to-stage skew (n × t_pd) which limits maximum operating frequency f_max = 1 / (n·t_pd) compared to synchronous counters.',
];

export const COUNTERS_REPORT: LabReportContent = {
  objective: COUNTERS_TEXTS.objective,
  theory: [
    'A digital counter is a sequential circuit that cycles through a prescribed sequence of N states upon receiving clock pulses; N is called the modulus (Mod-N) of the counter. Implementing a Mod-N counter requires at least n flip-flops satisfying 2^n ≥ N (for example, n = 4 flip-flops for Mod-10 or Mod-16, and n = 3 for Mod-6).',
    'In an asynchronous (ripple) counter such as IC 7493 (Mod-16) or IC 7490 (Mod-10 BCD), only the least-significant flip-flop receives the external clock; each subsequent stage is triggered by the output of the preceding stage. Consequently, propagation delays accumulate as t_total = n × t_pd, causing brief decoding glitches and capping f_max = 1 / (n·t_pd).',
    'In a synchronous counter, all flip-flops share one common clock line and use combinational AND steering logic so every required bit transitions simultaneously after a single flip-flop delay t_total = 1 × t_pd. Every Mod-N counter divides the input clock frequency by N at its most significant output: f_out = f_clock / N.',
  ],
  formula:
    '2^n ≥ N (n = ⌈log₂ N⌉)  |  f_out = f_clock / N  |  t_ripple = n × t_pd  |  t_sync = 1 × t_pd  |  f_max = 1 / t_total',
  apparatus: [
    'Digital IC Trainer Board (+5 V regulated supply, variable clock generator 10–500 kHz, manual single-step pulser, 7-segment display, and 4-bit LED monitor)',
    'IC 7493 (4-Bit Binary Ripple Counter) and IC 7490 (BCD Mod-10 Decade Counter)',
    '2 × IC 7476 (Dual JK Flip-Flops) + IC 7408 (Quad AND Gate) for synchronous 4-bit and Mod-12 counters',
    'Digital Frequency Counter and Dual-Trace Oscilloscope for f_out and propagation-delay verification',
  ],
  procedure: [
    'Confirm the digital IC trainer +5 V DC power supply is OFF. Select the bench clock frequency f_clock (e.g., 100 kHz) and verify the counter IC wiring (V_CC, GND, Q_A→CKB cascade, and reset gates).',
    'Switch +5 V DC Power ON and press Reset to initialize the counter to 0000 (decimal 0).',
    'Select the first counter architecture (e.g., 4-Bit Ripple IC 7493). Apply single clock pulses or run a full cycle of N pulses to confirm binary counting from 0 up to N − 1 and exact wrap-around back to 0.',
    'Observe the multi-track timing waveforms (CLK, Q_0, Q_1, Q_2, Q_3) and measure the output frequency f_out = f_clock / N and total propagation delay t_total.',
    'Record the verified counter parameters into the observation table.',
    'Repeat for at least 3 distinct counter designs (including an asynchronous ripple counter, Mod-10 decade IC 7490, and a synchronous JK counter) at the same clock frequency f_clock, then switch +5 V Power OFF.',
  ],
  discussion: [
    'Measured output frequencies matched f_out = f_clock / N across all recorded Mod-N counters within small bench counter tolerance (< 0.5%).',
    'Comparing 4-bit ripple (60.0 ns cumulative delay) against 4-bit synchronous JK (15.0 ns parallel delay) demonstrated why synchronous architectures support 4× higher maximum clock rates without ripple decoding glitches.',
  ],
  precautions: COUNTERS_PRECAUTIONS,
};

export const COUNTERS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the modulus (Mod-N) of a counter, and how many flip-flops are required to build a Mod-10 decade counter?',
    answer:
      'Modulus N is the total number of distinct states through which the counter cycles before repeating. Since 2³ = 8 < 10 ≤ 16 = 2⁴, a Mod-10 decade counter requires n = 4 flip-flops.',
  },
  {
    id: 2,
    question: 'How does an asynchronous (ripple) counter differ from a synchronous counter in clocking and speed?',
    answer:
      'In a ripple counter, only the first flip-flop receives the external clock and each stage clocks the next, so delays add up to n × t_pd. In a synchronous counter, all flip-flops share one common clock and switch simultaneously in 1 × t_pd, allowing much higher clock frequencies.',
  },
  {
    id: 3,
    question: 'If a 100 kHz clock drives a Mod-10 decade counter (IC 7490), what is the output frequency at Q_3?',
    answer:
      'A Mod-N counter divides the input clock frequency by N, so f_out = f_clock / N = 100 kHz / 10 = 10.0 kHz.',
  },
  {
    id: 4,
    question: 'How is a 4-bit binary counter truncated to form a Mod-10 (BCD) counter?',
    answer:
      'The count runs from 0000 (0) to 1001 (9). As soon as the transient state 1010 (decimal 10, where Q_3 = 1 and Q_1 = 1) appears, an AND/NAND reset gate asserts the asynchronous clear inputs to immediately reset all flip-flops to 0000.',
  },
  {
    id: 5,
    question: 'Why do decoding glitches (spikes) appear when decoding states of an asynchronous ripple counter?',
    answer:
      'Because the flip-flop outputs do not change simultaneously; during the brief ripple propagation interval (n × t_pd), temporary intermediate binary states appear before the final count settles, causing short false pulses on combinational decoders.',
  },
  {
    id: 6,
    question: 'How do you wire IC 7493 to operate as a Mod-6 counter?',
    answer:
      'Use 3 flip-flops (Q_0, Q_1, Q_2) and connect Q_2 and Q_1 to the internal reset NAND inputs R_01 and R_02. When the count reaches 110 (decimal 6), R_01 = R_02 = 1 resets the counter immediately back to 000, yielding states 0 through 5.',
  },
  {
    id: 7,
    question: 'If each flip-flop has a propagation delay t_pd = 15 ns, what is the maximum safe clock frequency of a 4-bit ripple counter versus a 4-bit synchronous counter?',
    answer:
      'For the 4-bit ripple counter, t_total = 4 × 15 ns = 60 ns, so f_max = 1 / 60 ns ≈ 16.67 MHz. For the 4-bit synchronous counter (ignoring gate delay), t_total = 15 ns, so f_max ≈ 66.67 MHz—four times faster.',
  },
  {
    id: 8,
    question: 'What is a lockout state in a truncated synchronous counter, and how is it prevented?',
    answer:
      'A lockout state is an unused binary state (such as 1010–1111 in a Mod-10 counter) from which the counter cannot return to its valid counting sequence if entered due to noise at power-up. Self-correcting next-state logic or an asynchronous power-on clear ensures unused states transition back into the valid cycle.',
  },
];
