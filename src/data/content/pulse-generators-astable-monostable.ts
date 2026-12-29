import type { LabReportContent, VivaItem } from '../sharedTexts';

export const PULSE_555_TEXTS = {
  title: 'Pulse Generators: Astable and Monostable',
  subtitle: 'IC 555 Astable Frequency, Duty Cycle & Monostable One-Shot Pulse Width',
  objective:
    'To design and verify IC 555 astable (free-running rectangular wave) and monostable (one-shot triggerable pulse) multivibrators, measure period T, frequency f, duty cycle D, and pulse width T_W on an oscilloscope for entered resistor and capacitor values (R_A, R_B, C), and compare measured values against f = 1.44 / ((R_A + 2R_B)C) and T_W = 1.1 RC.',
} as const;

export const PULSE_555_PRECAUTIONS: string[] = [
  'Keep the +5 V DC regulated power supply switched OFF while inserting the IC 555 or swapping timing resistors R_A, R_B, and capacitor C.',
  'Verify IC 555 pin orientation from the notch (Pin 8 to +5 V, Pin 1 to GND, Pin 4 Reset tied HIGH to +5 V) before applying power.',
  'Use a minimum resistance of at least 1 kΩ for R_A so the internal discharge transistor on Pin 7 does not draw excessive current when discharging C.',
  'Bypass Pin 5 (Control Voltage) to ground with a 0.01 µF ceramic capacitor on a real breadboard to prevent supply noise from jittering the 1/3 V_CC and 2/3 V_CC comparator thresholds.',
  'In Monostable mode, ensure the negative-going trigger pulse on Pin 2 is narrower than the expected output pulse width T_W = 1.1 RC so the timer does not remain latched HIGH.',
  'Record at least 3 distinct RC combinations under the same multivibrator mode and verify every measured timing value against the theoretical formula.',
];

export const PULSE_555_REPORT: LabReportContent = {
  objective: PULSE_555_TEXTS.objective,
  theory: [
    'The IC 555 timer contains a precision resistive voltage divider setting internal comparator thresholds at (1/3)V_CC and (2/3)V_CC, two voltage comparators, an SR flip-flop, an output buffer (Pin 3), and an open-collector discharge transistor (Pin 7).',
    'In Astable mode (Pin 2 tied to Pin 6), capacitor C charges from (1/3)V_CC to (2/3)V_CC through (R_A + R_B) for t_HIGH = 0.693(R_A + R_B)C and discharges from (2/3)V_CC to (1/3)V_CC through R_B for t_LOW = 0.693 R_B C. The oscillation frequency is f = 1.44 / ((R_A + 2R_B)C) with duty cycle D = (R_A + R_B) / (R_A + 2R_B) × 100%, which is always greater than 50% in the standard topology.',
    'In Monostable (one-shot) mode, Pin 3 rests LOW and C is held discharged at 0 V until a negative-going trigger pulse below (1/3)V_CC arrives at Pin 2. The SR flip-flop sets Pin 3 HIGH and C charges through R_A toward V_CC until reaching (2/3)V_CC after pulse width T_W = ln(3)·R_A·C ≈ 1.1 R_A C, at which instant Pin 3 returns LOW and Pin 7 discharges C back to 0 V.',
  ],
  formula:
    'Astable: f = 1.44 / ((R_A + 2R_B)·C),  D = (R_A + R_B) / (R_A + 2R_B) × 100%  |  Monostable: T_W = 1.1 · R · C',
  apparatus: [
    'IC 555 Timer (8-pin DIP) mounted on a laboratory breadboard',
    'Assorted timing resistors R_A and R_B (1 kΩ – 100 kΩ) and non-polarized capacitors C (0.01 µF – 10 µF)',
    'Regulated +5 V DC power supply with power switch',
    'Manual negative-edge trigger push-button / pulse source for Pin 2 (Monostable mode)',
    'Dual-trace oscilloscope (CH1 Pin 3 output V_out, CH2 capacitor voltage V_C)',
  ],
  procedure: [
    'Confirm the +5 V DC power supply is OFF, place the IC 555 on the breadboard, connect Pin 8 and Pin 4 to +5 V, Pin 1 to GND, and wire either the Astable (R_A, R_B, C with Pin 2–6 tied) or Monostable (R_A, C with Pin 2 trigger switch) circuit.',
    'Connect oscilloscope CH1 to Pin 3 (output V_out) and CH2 to Pin 6 (capacitor voltage V_C) with DC coupling and common ground.',
    'Switch +5 V power ON. In Astable mode, observe the continuous rectangular wave on CH1 and the sawtooth capacitor trace cycling between 1.67 V and 3.33 V on CH2. In Monostable mode, press the Pin 2 negative-edge trigger to launch a single pulse.',
    'Measure period T, high time t_HIGH, low time t_LOW, duty cycle D, and frequency f (Astable) or single pulse width T_W (Monostable) from the oscilloscope timebase.',
    'Calculate the theoretical frequency f = 1.44 / ((R_A + 2R_B)C) or pulse width T_W = 1.1 RC from your entered R and C values and compute the percentage error.',
    'Repeat for at least 3–4 distinct (R_A, R_B, C) combinations under the same mode to verify exact timing scaling across frequencies or pulse widths.',
  ],
  discussion: [
    'Measured astable frequencies and duty cycles match f = 1.44 / ((R_A + 2R_B)C) and D = (R_A + R_B)/(R_A + 2R_B) × 100% closely, while CH2 confirms capacitor oscillation strictly between (1/3)V_CC and (2/3)V_CC.',
    'In monostable mode, each negative trigger on Pin 2 produces a repeatable calibrated pulse of duration T_W = 1.1 RC that is independent of supply voltage V_CC because both the charging ramp and the (2/3)V_CC threshold scale linearly with V_CC.',
  ],
  precautions: PULSE_555_PRECAUTIONS,
};

export const PULSE_555_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why are the oscillation frequency and monostable pulse width of an IC 555 practically independent of supply voltage V_CC?',
    answer:
      'Because both the capacitor charging target (V_CC) and the internal comparator thresholds ((1/3)V_CC and (2/3)V_CC) are proportional to V_CC. When solving V_C(t) = V_CC(1 − e^(−t/RC)) = (2/3)V_CC, V_CC cancels out completely, leaving T_W = RC·ln(3) ≈ 1.1 RC.',
  },
  {
    id: 2,
    question: 'Where does the factor 1.1 in the monostable formula T_W = 1.1 RC come from?',
    answer:
      'Starting from 0 V, the capacitor charges as V_C(t) = V_CC(1 − e^(−t/RC)). Setting V_C(T_W) = (2/3)V_CC yields e^(−T_W/RC) = 1/3, so T_W = RC·ln(3) ≈ 1.0986 RC ≈ 1.1 RC.',
  },
  {
    id: 3,
    question: 'Where does the factor 1.44 in the astable frequency formula f = 1.44 / ((R_A + 2R_B)C) come from?',
    answer:
      'Charging from (1/3)V_CC to (2/3)V_CC takes t_HIGH = ln(2)·(R_A + R_B)C and discharging from (2/3)V_CC back to (1/3)V_CC takes t_LOW = ln(2)·R_B C. Thus T = ln(2)·(R_A + 2R_B)C and f = 1/T = [1/ln(2)] / ((R_A + 2R_B)C) ≈ 1.44 / ((R_A + 2R_B)C).',
  },
  {
    id: 4,
    question: 'Why is the duty cycle of a standard IC 555 astable multivibrator always greater than 50%?',
    answer:
      'Because the capacitor charges through both R_A + R_B during the HIGH state but discharges only through R_B during the LOW state. Since R_A > 0, t_HIGH is always strictly longer than t_LOW, making D = (R_A + R_B)/(R_A + 2R_B) > 50%.',
  },
  {
    id: 5,
    question: 'How can you make a standard 555 astable duty cycle approach 50% without adding extra diodes?',
    answer:
      'Choose R_B much larger than R_A (R_B ≫ R_A, keeping R_A ≥ 1 kΩ). Then (R_A + R_B)/(R_A + 2R_B) approaches R_B / (2R_B) = 50% (for example, R_A = 2 kΩ and R_B = 19 kΩ gives 52.4%).',
  },
  {
    id: 6,
    question: 'What is the function of Pin 7 (Discharge) inside the IC 555 timer?',
    answer:
      'Pin 7 connects to the collector of an internal NPN discharge transistor driven by the inverted flip-flop output. Whenever Pin 3 goes LOW, the transistor turns ON and provides a low-resistance path to ground to discharge capacitor C.',
  },
  {
    id: 7,
    question: 'Why must the Pin 2 trigger pulse in a 555 monostable be shorter than the expected output pulse width T_W?',
    answer:
      'If Pin 2 stays below (1/3)V_CC after the capacitor reaches (2/3)V_CC, the lower trigger comparator continues holding the internal flip-flop SET, keeping Pin 3 latched HIGH until Pin 2 finally rises above (1/3)V_CC.',
  },
  {
    id: 8,
    question: 'Why should R_A never be reduced to 0 Ω in an astable IC 555 circuit?',
    answer:
      'When Pin 7 turns ON during the LOW half-cycle, it connects directly to ground. If R_A = 0 Ω, Pin 7 shorts the +V_CC supply directly to ground, drawing excessive current and damaging the IC 555 discharge transistor.',
  },
];
