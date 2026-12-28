import { LabReportContent, VivaItem } from '../sharedTexts';

export const CSR_TEXTS = {
  objective:
    'To construct and verify a 4-bit binary counter (modulo-16, counting 0 to 15) and a 4-bit shift register (shift-right and shift-left) using JK flip-flops, observe LED output states Q₃ Q₂ Q₁ Q₀ on each clock pulse, and plot the digital timing diagram.',
  formulaBanner:
    'Modulo-16 Counter: N = 2⁴ = 16 states (0000₂–1111₂) · Q(t+1) = [Q(t) + 1] mod 16  |  Shift Register: Q_{k}(t+1) = Q_{k±1}(t)',
};

export const CSR_PRECAUTIONS: string[] = [
  'Keep the +5 V DC logic trainer power supply OFF while wiring JK flip-flop clock, J/K, preset, and clear lines.',
  'Connect unused asynchronous PRESET and CLEAR pins to their inactive logic level (+5 V for active-low inputs) so noise does not randomly reset the flip-flops.',
  'Use a debounced single-step manual clock pulse generator so each button press delivers exactly one clean clock edge without multiple spurious counts.',
  'Always pulse the master CLEAR (CLR = 0000) before starting a counter or shift-register observation sequence to establish a known initial state.',
  'In modulo-16 counter mode, tie all J and K inputs HIGH (+5 V) so each stage operates in pure toggle mode.',
  'Keep the same operating mode (Counter, Shift Right, or Shift Left) active across a complete observation table.',
];

export const CSR_REPORT: LabReportContent = {
  objective: CSR_TEXTS.objective,
  theory: [
    'A JK flip-flop is a versatile clocked bistable sequential element whose next state depends on J, K, and the active clock edge. When J = K = 1, the flip-flop toggles its output (Q → Q̄) on every active clock transition, dividing the input clock frequency by 2.',
    'Cascading four JK flip-flops (Q₀ LSB through Q₃ MSB) forms a 4-bit binary modulo-16 counter capable of N = 2⁴ = 16 distinct binary states from 0000₂ (0) to 1111₂ (15). On the 16th clock pulse, all four outputs roll over cleanly back to 0000₂, so the output frequencies follow f(Q₀) = f_clk / 2, f(Q₁) = f_clk / 4, f(Q₂) = f_clk / 8, and f(Q₃) = f_clk / 16.',
    'Rewiring the same four JK flip-flops as a serial-in/parallel-out (SIPO) shift register connects each stage’s Q and Q̄ outputs to the J and K inputs of the adjacent flip-flop, with all four clock terminals driven in parallel by a common clock line.',
    'In Shift-Right mode, a serial input bit D_in enters MSB Q₃ and shifts rightward (Q₃ → Q₂ → Q₁ → Q₀) by one bit position per clock pulse; in Shift-Left mode, D_in enters LSB Q₀ and shifts leftward (Q₀ → Q₁ → Q₂ → Q₃). Shifting a binary word left multiplies it by 2 (modulo 16), while shifting right divides it by 2.',
  ],
  formula: 'Modulus N = 2ⁿ = 16 (n = 4)  |  Decimal = 8Q₃ + 4Q₂ + 2Q₁ + Q₀  |  Shift Right/Left per CLK',
  apparatus: [
    'Digital logic trainer board with regulated +5 V DC power supply',
    'Two dual JK flip-flop ICs (74LS76 / 74LS73, 4 flip-flops total for Q₃, Q₂, Q₁, Q₀)',
    'Debounced manual single-step clock pulse generator (CLK button)',
    'Logic input toggle switches (Serial Data D_in, Clear CLR, and Mode wiring selector)',
    'Four output indicator LED lamps (Q₃, Q₂, Q₁, Q₀) and decimal state display',
  ],
  procedure: [
    'Verify the four JK flip-flop IC connections, +5 V/GND supply rails, debounced clock line, and LED lamps with logic power OFF.',
    'Switch the +5 V DC logic supply ON and select 4-Bit Binary Counter (Mod-16) mode.',
    'Press Master Clear so all four output lamps read Q₃Q₂Q₁Q₀ = 0000₂ (Decimal 0) at CLK = 0 and record the initial state.',
    'Press the manual Clock Pulse button step by step, observing the LED lamps count upward in binary (0001, 0010, ..., 1111) and roll over to 0000 on pulse 16; record the state at each pulse.',
    'Inspect the live timing diagram showing square-wave frequency division across Q₀, Q₁, Q₂, and Q₃ versus clock pulse.',
    'Clear the table (or switch to Shift-Right / Shift-Left mode), toggle the Serial Input switch D_in between 0 and 1 across successive clock pulses, and verify bit-by-bit shifting across Q₃–Q₀.',
  ],
  discussion: [
    'The recorded binary states match the exact modulo-16 sequence 0 through 15 with frequency halving at each successive flip-flop stage.',
    'In shift-register operation, each serial input bit propagates deterministically through all four flip-flop lamps at one stage per clock pulse.',
  ],
  precautions: CSR_PRECAUTIONS,
};

export const CSR_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the modulus of a 4-bit binary counter and how many distinct states does it have?',
    answer:
      'A 4-bit binary counter is a modulo-16 (MOD-16) counter with N = 2⁴ = 16 distinct binary states ranging from 0000₂ (0) to 1111₂ (15), after which it rolls over to 0000₂.',
  },
  {
    id: 2,
    question: 'Why must J and K both be tied to logic 1 (HIGH) in a JK binary counter?',
    answer:
      'In a JK flip-flop, J = K = 1 activates the toggle state so Q switches to Q̄ on every active clock edge, dividing the clock frequency by 2 at each stage.',
  },
  {
    id: 3,
    question: 'What is the difference between a ripple (asynchronous) counter and a synchronous counter?',
    answer:
      'In a ripple counter, only the first flip-flop receives the external clock while each subsequent stage is clocked by the preceding stage’s output, creating cumulative propagation delay. In a synchronous counter, all flip-flops share one common clock and change state simultaneously.',
  },
  {
    id: 4,
    question: 'Why is a debounced clock switch essential when stepping a counter manually?',
    answer:
      'Mechanical push-buttons bounce open and closed several times within milliseconds; without debouncing, a single press generates multiple voltage edges and causes the counter to skip several numbers unpredictably.',
  },
  {
    id: 5,
    question: 'How is a JK flip-flop converted into a D-type stage inside a shift register?',
    answer:
      'By connecting the data input (or preceding Q) to J and its complement (or preceding Q̄) to K, so J and K are always opposite and the flip-flop copies D onto Q on the active clock edge.',
  },
  {
    id: 6,
    question: 'What arithmetic operation corresponds to shifting an unsigned binary number one bit left or one bit right?',
    answer:
      'Shifting one bit left (with 0 shifted into LSB) multiplies the binary value by 2, whereas shifting one bit right (with 0 shifted into MSB) performs integer division by 2.',
  },
  {
    id: 7,
    question: 'If a 16 kHz clock drives a 4-bit binary counter, what is the output frequency at Q₃ (MSB)?',
    answer:
      'Each stage divides frequency by 2, so Q₃ outputs f_clk / 2⁴ = 16 kHz / 16 = 1 kHz.',
  },
  {
    id: 8,
    question: 'How many clock pulses are required to load a 4-bit serial word completely into a 4-bit SIPO shift register?',
    answer:
      'Exactly 4 clock pulses are required—one pulse per bit—so the first entered bit reaches the far end while the fourth bit enters the first stage.',
  },
];
