import type { LabReportContent, VivaItem } from '../sharedTexts';

export const IC555_TEXTS = {
  title: 'IC-555 Timer',
  subtitle: 'Astable and Monostable Characteristics, Frequency & Duty Cycle',
  objective:
    'To construct and investigate the astable and monostable characteristics of the IC-555 timer, measure output period T, HIGH time T_H, LOW time T_L, frequency f, and duty cycle D on an oscilloscope for entered R_A, R_B, C, and supply voltage V_CC values, and compare measured results against f = 1.44 / ((R_A + 2R_B)C), D = (R_A + R_B) / (R_A + 2R_B), and monostable pulse width T_W = 1.1 R_A C.',
  formulaSummary:
    'Astable: f = 1.44 / ((R_A + 2R_B)C)  |  Duty D = (R_A + R_B) / (R_A + 2R_B)  |  Monostable: T_W = 1.1 R_A C',
};

export const IC555_PRECAUTIONS: string[] = [
  'Always keep the regulated DC power supply (+V_CC) switched OFF while inserting the 8-pin IC-555 DIP or changing timing resistors R_A, R_B, and capacitor C.',
  'Identify Pin 1 from the semicircular notch or dot on the IC-555 package before wiring: Pin 8 connects to +V_CC, Pin 1 to GND, and Pin 4 (RESET) must be tied HIGH to +V_CC.',
  'Never reduce R_A to 0 Ω in astable mode, because Pin 7 (internal discharge transistor) shorts directly to ground during T_L and would short-circuit the power supply.',
  'Connect a 0.01 µF ceramic bypass capacitor from Pin 5 (Control Voltage) to ground to suppress high-frequency supply noise on the internal 2/3 V_CC reference.',
  'Keep V_CC strictly within the NE555 rated window of 4.5 V to 15.0 V and check breadboard polarity before energising the circuit.',
  'In monostable mode, apply a clean negative-going trigger pulse on Pin 2 that drops below (1/3)V_CC and is shorter than the expected output pulse width T_W = 1.1 R_A C.',
  'Use calibrated oscilloscope time-base (ms/div) and vertical gain (V/div) settings so at least two full astable cycles or the complete monostable pulse span the graticule cleanly.',
];

export const IC555_REPORT: LabReportContent = {
  objective: IC555_TEXTS.objective,
  formula: IC555_TEXTS.formulaSummary,
  theory: [
    'The IC-555 is an 8-pin monolithic timing integrated circuit built around a three-resistor precision voltage divider (three equal 5 kΩ resistors) that establishes internal reference potentials at (1/3)V_CC for the lower Trigger comparator (Pin 2) and (2/3)V_CC for the upper Threshold comparator (Pin 6).',
    'The two comparators drive an internal SR flip-flop whose complementary output controls a high-current totem-pole output stage (Pin 3) and an open-collector NPN discharge transistor (Pin 7). Because both comparator thresholds scale linearly with V_CC, the RC charging and discharging intervals cancel V_CC out, making oscillation frequency and pulse width practically independent of supply voltage.',
    'In Astable (free-running) mode, Pins 2 and 6 are tied together across the timing capacitor C. The capacitor charges from (1/3)V_CC to (2/3)V_CC through (R_A + R_B), giving HIGH time T_H = 0.693(R_A + R_B)C, and discharges from (2/3)V_CC back to (1/3)V_CC through R_B into Pin 7, giving LOW time T_L = 0.693 R_B C. The total period is T = T_H + T_L = 0.693(R_A + 2R_B)C, yielding frequency f = 1.44 / ((R_A + 2R_B)C) and duty cycle D = T_H / T = (R_A + R_B) / (R_A + 2R_B).',
    'In Monostable (one-shot) mode, C is held discharged by Pin 7 until a brief negative-going trigger pulse (< (1/3)V_CC) at Pin 2 sets the flip-flop HIGH and turns off the discharge transistor. C then charges from 0 V to (2/3)V_CC through R_A, producing a single calibrated rectangular pulse of width T_W = R_A C ln(3) ≈ 1.1 R_A C before resetting to LOW.',
  ],
  apparatus: [
    'IC-555 Timer (8-pin DIP) mounted on a solderless breadboard',
    'Regulated DC Power Supply (4.5 V – 15.0 V, e.g., +5 V / +9 V / +12 V)',
    'Assorted carbon-film resistors R_A and R_B (1 kΩ to 47 kΩ)',
    'Timing capacitors C (0.047 µF to 0.47 µF) and 0.01 µF Pin 5 bypass capacitor',
    'Dual-trace Cathode Ray / Digital Storage Oscilloscope (CRO/DSO) with 10× probes',
    'Momentary push-button trigger switch (for Monostable Pin 2 trigger) and connecting jumpers',
  ],
  procedure: [
    'Keep the DC power supply switched OFF. Seat the IC-555 across the centre trough of the breadboard, verify the Pin 1 notch, connect Pin 8 and Pin 4 to +V_CC, Pin 1 to GND, and attach a 0.01 µF capacitor from Pin 5 to GND.',
    'For Astable mode, connect R_A between +V_CC and Pin 7, R_B between Pin 7 and Pin 6, tie Pin 2 to Pin 6, and connect capacitor C from Pin 2/6 to GND.',
    'Connect Channel 1 of the oscilloscope to Pin 3 (Output V_out) and Channel 2 to Pin 6/2 (Capacitor voltage V_C), with both probe ground clips tied to Pin 1 (GND).',
    'Set the DC supply to the chosen V_CC (e.g., 9 V), switch Power ON, and adjust the oscilloscope time-base to display two complete output cycles clearly.',
    'Measure the HIGH duration T_H, LOW duration T_L, and full period T = T_H + T_L directly from the waveform timing marks. Compute measured frequency f = 1/T and duty cycle D = (T_H / T) × 100%.',
    'Switch Power OFF before changing R_A, R_B, or C; repeat measurements for at least three distinct RC combinations and compare every trial against f = 1.44 / ((R_A + 2R_B)C) and D = (R_A + R_B) / (R_A + 2R_B).',
    'For Monostable mode, wire R_A from +V_CC to Pins 6 and 7 tied together, C from Pin 6/7 to GND, and connect a negative-going push-button trigger to Pin 2. Apply power, trigger a single shot, and measure output pulse width T_W against 1.1 R_A C.',
  ],
  discussion: [
    'Measured astable oscillation frequencies and duty cycles match the theoretical expressions f = 1.44 / ((R_A + 2R_B)C) and D = (R_A + R_B) / (R_A + 2R_B) within typical laboratory resistor and capacitor tolerances (±1–2%).',
    'The capacitor waveform V_C(t) oscillates strictly between (1/3)V_CC and (2/3)V_CC, confirming the operation of the internal three-5 kΩ divider and dual comparators.',
    'Varying V_CC across 5 V, 9 V, 12 V, and 15 V scales the Pin 3 HIGH amplitude and comparator thresholds linearly while leaving T_H, T_L, frequency f, and duty cycle D unchanged.',
    'Small discrepancies between measured and theoretical values arise mainly from component tolerance (±1–5% in physical resistors/capacitors), stray breadboard capacitance, and oscilloscope cursor resolution.',
  ],
  precautions: IC555_PRECAUTIONS,
};

export const IC555_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why is the IC-555 timer named "555" and what voltages do its internal comparators use?',
    answer:
      'The name comes from the three matched 5 kΩ resistors connected in series between +V_CC and GND inside the chip. This resistive divider sets the lower Trigger comparator (Pin 2) reference to (1/3)V_CC and the upper Threshold comparator (Pin 6) reference to (2/3)V_CC.',
  },
  {
    id: 2,
    question: 'Why do the oscillation frequency and monostable pulse width remain practically independent of supply voltage V_CC?',
    answer:
      'Both the charging voltage (+V_CC) and the comparator switching thresholds ((1/3)V_CC and (2/3)V_CC) scale proportionally with V_CC. When solving the exponential RC charging equation, V_CC cancels out identically, leaving T_H = 0.693(R_A + R_B)C, T_L = 0.693 R_B C, and T_W = 1.1 R_A C.',
  },
  {
    id: 3,
    question: 'Why is the duty cycle of a standard IC-555 astable multivibrator always greater than 50%?',
    answer:
      'During T_H the capacitor charges through both resistors (R_A + R_B), whereas during T_L it discharges only through R_B. Since R_A > 0, (R_A + R_B) is always strictly larger than R_B, so T_H > T_L and D = (R_A + R_B)/(R_A + 2R_B) is always above 50%.',
  },
  {
    id: 4,
    question: 'How can you modify a standard IC-555 astable circuit to obtain a duty cycle of 50% or less?',
    answer:
      'Connect a fast switching diode (such as 1N4148) in parallel with R_B (anode at Pin 7, cathode at Pin 6). During charging, the diode bypasses R_B so C charges solely through R_A (T_H ≈ 0.693 R_A C), while discharging still occurs through R_B (T_L ≈ 0.693 R_B C). Choosing R_A = R_B gives ~50% duty cycle, and R_A < R_B gives below 50%.',
  },
  {
    id: 5,
    question: 'What happens if resistor R_A is replaced with a short circuit (R_A = 0 Ω) in astable mode?',
    answer:
      'During the LOW half-cycle T_L, the internal NPN discharge transistor turns ON and pulls Pin 7 directly to ground. With R_A = 0 Ω, Pin 7 connects +V_CC straight to ground through the transistor, causing excessive current that overheats and destroys the IC-555.',
  },
  {
    id: 6,
    question: 'What is the purpose of connecting a 0.01 µF capacitor from Pin 5 (Control Voltage) to ground?',
    answer:
      'Pin 5 connects directly to the internal (2/3)V_CC node of the resistor divider. A 0.01 µF bypass capacitor shunts high-frequency power-supply ripple and electromagnetic noise to ground, preventing jitter or false triggering of the upper threshold comparator.',
  },
  {
    id: 7,
    question: 'Where does the factor 1.1 come from in the monostable pulse width formula T_W = 1.1 R_A C?',
    answer:
      'In monostable mode, the capacitor charges from 0 V toward V_CC via V_C(t) = V_CC(1 − e^(−t / R_A C)) until it crosses the upper threshold (2/3)V_CC. Setting 1 − e^(−T_W / R_A C) = 2/3 gives e^(−T_W / R_A C) = 1/3, so T_W = R_A C ln(3) ≈ 1.0986 R_A C ≈ 1.1 R_A C.',
  },
  {
    id: 8,
    question: 'Why must Pin 4 (RESET) be tied to +V_CC during normal timing operation, and what happens if it is pulled LOW?',
    answer:
      'Pin 4 is an active-LOW master reset input. Pulling Pin 4 below ~0.7 V overrides both comparators and forces the Pin 3 output immediately LOW while discharging C. Tying Pin 4 directly to +V_CC prevents accidental noise-induced resets.',
  },
];
