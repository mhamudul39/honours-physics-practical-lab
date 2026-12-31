import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SHIFT_REG_TEXTS = {
  pageTitle: 'Shift Registers',
  objective:
    'To construct and verify serial-in serial-out (SISO), serial-in parallel-out (SIPO), parallel-in serial-out (PISO), and parallel-in parallel-out (PIPO) 4-bit shift registers using IC 7495 / 74164 / 74165, as well as Ring (n states) and Johnson (2n states) feedback counters, confirming pulse-by-pulse data movement and transfer time t = N_pulses / f_clock.',
  formulaSummary:
    'SISO Delay = n pulses  |  t_transfer = N_pulses / f_clock  |  Ring = n states  |  Johnson = 2n states',
} as const;

export const SHIFT_REG_PRECAUTIONS: string[] = [
  'Switch the digital IC trainer +5.0 V DC supply OFF before inserting IC 7495, IC 74164, or IC 74165 and verify V_CC (pin 14/16) and GND (pin 7/8) continuity.',
  'Always clear the shift register to 0000 before starting SISO, SIPO, or Johnson runs, and preset the seed state 1000 before starting a Ring counter cycle.',
  'Use a debounced manual clock pulser (or stable square-wave generator) so each clock edge shifts the stored word by exactly one stage without contact bounce.',
  'On PISO IC 74165, hold SH/LD\' LOW only during the single parallel load pulse, then return SH/LD\' HIGH so subsequent clock edges shift bits serially toward Q_3.',
  'Keep the 4-bit test word (e.g., 1011) and clock frequency f_clock unchanged across modes while comparing SISO, SIPO, PISO, and PIPO transfer latencies.',
  'Verify each bit on the Q_0 – Q_3 output LEDs pulse-by-pulse against the expected shift sequence before recording.',
];

export const SHIFT_REG_REPORT: LabReportContent = {
  objective: SHIFT_REG_TEXTS.objective,
  theory: [
    'A shift register is a cascade of n edge-triggered D flip-flops sharing a common clock so that each active clock edge transfers the stored bit of stage i into stage i + 1. Depending on how data enter and leave the chain, four fundamental modes arise: SISO (serial delay line), SIPO (serial-to-parallel converter, IC 74164), PISO (parallel-to-serial converter, IC 74165), and PIPO (parallel buffer latch, IC 7495).',
    'For an n-bit shift register clocked at frequency f_clock, SISO requires n pulses to load the word (delaying the first bit by n clock periods) and 2n − 1 pulses to shift the entire word completely out serially; SIPO requires n pulses before all bits appear simultaneously at the parallel outputs; PISO needs 1 load pulse plus n − 1 shift pulses; and PIPO transfers all n bits in 1 single clock pulse. Data transfer time equals t_transfer = N_pulses / f_clock.',
    'Connecting the final stage back to the serial input converts a shift register into a synchronous feedback counter: direct feedback Q_3 → D_0 yields an n-state Ring counter (4 unique states for n = 4), whereas inverted feedback Q\'_3 → D_0 yields a twisted-ring Johnson counter with 2n = 8 unique states where only one bit changes per clock edge, eliminating multi-bit transition race glitches during 2-input AND decoding.',
  ],
  formula:
    'SISO Delay = n pulses  |  SIPO Load = n pulses  |  t_transfer = N_pulses / f_clock  |  Ring = n states  |  Johnson = 2n states',
  apparatus: [
    'Digital IC Trainer Board (+5.0 V DC regulated supply, debounced manual clock switch, variable clock generator 1–1000 kHz, 4-bit data switches, and Q_0 – Q_3 LED monitors)',
    'IC 7495 (4-Bit Parallel-Access Shift Register), IC 74164 (SIPO Shift Register), and IC 74165 (PISO Shift Register)',
    'Connecting patch cords and logic probe / timing analyzer',
  ],
  procedure: [
    'Ensure trainer +5 V DC Power is OFF. Select a 4-bit binary data word (e.g., 1011) on the input logic switches and set the reference clock frequency f_clock (e.g., 100 kHz).',
    'Switch +5 V DC Power ON and select the first register mode (e.g., SISO on IC 7495). Clear the register to 0000.',
    'Apply single clock pulses one by one, observing the 4-bit register LEDs (Q_0 Q_1 Q_2 Q_3) and serial output Q_3 on each clock edge. Note that the full word appears inside the register after 4 pulses and finishes emerging serially at pulse 7.',
    'Record verified pulse states into the observation table, then switch modes to SIPO (IC 74164), PISO (IC 74165), PIPO, Ring counter, and Johnson counter using the same 4-bit word and f_clock.',
    'Compare the number of clock pulses required for serial and parallel output availability and verify data transfer time t_transfer = N_pulses / f_clock across at least 3 modes.',
    'Inspect the timing diagram and register decimal step graph, verify 100% pulse-by-pulse sequence match in the Result section, then switch +5 V Power OFF.',
  ],
  discussion: [
    'Pulse-by-pulse verification confirmed that PIPO achieves 1-clock parallel transfer (fastest throughput), SIPO requires n = 4 clocks to convert serial streams into parallel words, and SISO introduces an exact n-clock serial delay.',
    'In feedback modes, direct Q_3 → D_0 feedback circulated a single 1 across n = 4 Ring states, while inverted Q\'_3 → D_0 feedback doubled the cycle length to 2n = 8 Johnson states with only a single bit changing per clock edge.',
  ],
  precautions: SHIFT_REG_PRECAUTIONS,
};

export const SHIFT_REG_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'How many clock pulses are required to enter a 4-bit word into a SISO shift register and then shift it completely out serially?',
    answer:
      'Loading the 4 bits takes n = 4 clock pulses (with the first bit appearing at Q_3 on pulse 4), and shifting the remaining 3 bits out takes n − 1 = 3 additional pulses, for a total of 2n − 1 = 7 clock pulses.',
  },
  {
    id: 2,
    question: 'What is the main advantage of PIPO over SISO in terms of data transfer time?',
    answer:
      'A PIPO register transfers all n bits simultaneously on 1 clock pulse (t = 1 / f_clock), whereas SISO requires 2n − 1 pulses (t = (2n − 1) / f_clock), making PIPO much faster at the cost of more I/O pins.',
  },
  {
    id: 3,
    question: 'Where are SIPO (IC 74164) and PISO (IC 74165) shift registers used in real digital systems?',
    answer:
      'PISO registers serialize parallel bytes at a transmitter (e.g., UART, SPI, keyboard matrix scanners) to send over a single wire, while SIPO registers reconstruct parallel bytes at the receiver (e.g., LED drivers, serial communication interfaces).',
  },
  {
    id: 4,
    question: 'How many unique states do a 4-bit Ring counter and a 4-bit Johnson counter have?',
    answer:
      'An n-bit Ring counter has n = 4 unique states (1000, 0100, 0010, 0001), whereas an n-bit Johnson (twisted-ring) counter has 2n = 8 unique states.',
  },
  {
    id: 5,
    question: 'Why does a Johnson counter suppress decoding race glitches, and is it completely immune to all glitches?',
    answer:
      'Because only one flip-flop changes state on each clock edge (like Gray code), a Johnson counter eliminates multi-bit transition race glitches and allows every state to be decoded with a simple 2-input AND gate. However, it is not strictly immune to every physical glitch: slight flip-flop propagation-delay skew, clock skew, or unequal inverter/gate delays in the decoding logic can still create brief narrow spikes unless outputs are synchronously strobed or registered.',
  },
  {
    id: 6,
    question: 'What happens if a 4-bit Ring counter powers up in the all-zero state 0000?',
    answer:
      'With direct Q_3 → D_0 feedback, 0000 recirculates zeros forever (a lockout state). A preset pulse must initialize 1000 at startup, or self-correcting NOR feedback must inject a 1 when Q_0 = Q_1 = Q_2 = 0.',
  },
  {
    id: 7,
    question: 'Calculate the data transfer time to load an 8-bit SIPO register clocked at f_clock = 100 kHz.',
    answer:
      'Loading 8 bits requires 8 clock pulses, so t_transfer = N_pulses / f_clock = 8 / (100 × 10³ Hz) = 80 µs.',
  },
  {
    id: 8,
    question: 'Why do shift registers require edge-triggered flip-flops rather than simple level-sensitive latches?',
    answer:
      'With level-sensitive latches, a data bit would race through all four stages during a single HIGH clock pulse. Edge-triggered flip-flops ensure data advance by strictly one stage per active clock edge.',
  },
];
