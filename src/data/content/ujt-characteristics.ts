import { LabReportContent, VivaItem } from '../sharedTexts';

export const UJT_TEXTS = {
  objective:
    'To plot the emitter V–I characteristic curve of a Unijunction Transistor (UJT) showing its peak point, negative resistance region, and valley point, determine the intrinsic stand-off ratio η, and measure the oscillation period T of a UJT relaxation oscillator across multiple R–C combinations to verify f ≈ 1 / [R C ln(1/(1 − η))].',
  formulaBanner:
    'η = (V_P − V_D) / V_BB  |  f = 1 / T ≈ 1 / [R C ln(1 / (1 − η))]  |  V_D ≈ 0.70 V',
};

export const UJT_PRECAUTIONS: string[] = [
  'Keep the interbase supply V_BB constant throughout a complete emitter characteristic sweep; changing V_BB shifts the peak voltage V_P.',
  'Always include a series current-limiting resistor in the emitter branch so the emitter current does not surge uncontrollably when the UJT enters its negative resistance region.',
  'Increase the emitter current slowly near the peak point I_P because the emitter voltage drops sharply once conduction begins.',
  'In relaxation oscillator mode, choose timing resistor R within the valid range (R_min < R < R_max) so the UJT both fires above I_P and turns off below I_V.',
  'Set the oscilloscope time-base so at least two full sawtooth cycles are clearly visible before measuring the period T.',
  'Switch off the DC power supply before changing the UJT module or swapping timing resistors and capacitors.',
];

export const UJT_REPORT: LabReportContent = {
  objective: UJT_TEXTS.objective,
  theory: [
    'A Unijunction Transistor (UJT) consists of a lightly doped n-type silicon bar with two ohmic base contacts (B₁ and B₂) and a single heavily doped p-type emitter junction (E) located closer to B₂. The internal interbase resistance R_BB = R_B1 + R_B2 acts as a voltage divider across the applied interbase supply V_BB.',
    'The intrinsic stand-off ratio η = R_B1 / (R_B1 + R_B2) sets the fraction η·V_BB of the supply voltage appearing internally at the emitter junction. As emitter voltage V_E increases, the p–n junction remains reverse-biased until V_E reaches the peak voltage V_P = η·V_BB + V_D (where V_D ≈ 0.70 V for silicon).',
    'Once V_E reaches V_P, holes are injected into the lower base region (B₁), dramatically increasing carrier concentration and lowering R_B1. Consequently, V_E falls rapidly even as emitter current I_E increases—creating the characteristic negative resistance region between the peak point (V_P, I_P) and valley point (V_V, I_V). Beyond I_V, the device enters saturation.',
    'In a UJT relaxation oscillator, capacitor C charges exponentially through timing resistor R toward V_BB until capacitor voltage reaches V_P. The UJT then fires and rapidly discharges C down to V_V through B₁, producing a sawtooth wave across C and sharp trigger pulses across R_B1 with frequency f ≈ 1 / [R C ln(1 / (1 − η))].',
  ],
  formula: 'η = (V_P − V_D) / V_BB   |   f = 1 / T ≈ 1 / [R C ln(1 / (1 − η))]',
  apparatus: [
    'Unijunction Transistor (2N2646) mounted on test board',
    'Regulated DC interbase power supply V_BB (0–15 V)',
    'Variable emitter DC source with series current-limiting resistor',
    'Digital voltmeter (V_E) and milliammeter (I_E)',
    'Precision timing resistors (10–47 kΩ) and capacitors (0.047–0.47 µF)',
    'Cathode-ray / digital storage oscilloscope for sawtooth period measurement',
  ],
  procedure: [
    'Connect the UJT emitter characteristic circuit with V_BB set to a fixed voltage (e.g., 10 V) and verify power is initially OFF.',
    'Switch V_BB ON and record V_E at I_E = 0 mA, then carefully increase emitter current in small steps to capture the maximum voltage (Peak Point V_P, I_P).',
    'Continue increasing I_E through the negative resistance region where V_E drops steadily until it reaches a minimum (Valley Point V_V, I_V), then record at least one point in the saturation region.',
    'Switch the circuit to the UJT relaxation oscillator configuration with timing resistor R and capacitor C connected to the emitter.',
    'Observe the sawtooth waveform across C on the oscilloscope and measure the oscillation period T (ms) for at least three distinct R–C combinations.',
    'Compute η = (V_P − 0.70) / V_BB, plot I_E vs V_E (marking Peak and Valley) and f vs 1/(RC), and compare measured frequencies with the theoretical oscillator formula.',
  ],
  discussion: [
    'The measured emitter characteristic clearly demonstrates the cutoff, negative resistance, and saturation regions characteristic of a silicon UJT.',
    'In the relaxation oscillator, plotting f = 1/T against 1/(RC) yields a straight line through the origin whose slope equals 1 / ln(1/(1 − η)), confirming the RC charging law.',
    'Small discrepancies between measured and theoretical oscillator frequencies arise from the finite capacitor discharge time through R_B1, non-zero valley voltage V_V, and resistor/capacitor tolerances.',
  ],
  precautions: UJT_PRECAUTIONS,
};

export const UJT_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why is the UJT called a unijunction transistor?',
    answer:
      'Because it contains only a single p–n junction formed between a heavily doped p-type emitter and a lightly doped n-type silicon bar, unlike a BJT which has two p–n junctions.',
  },
  {
    id: 2,
    question: 'What is the intrinsic stand-off ratio η and its typical value?',
    answer:
      'It is the internal resistance divider ratio η = R_B1 / (R_B1 + R_B2). For typical silicon UJTs like the 2N2646, η lies between 0.55 and 0.80 and depends only on device geometry.',
  },
  {
    id: 3,
    question: 'How is peak voltage V_P related to interbase supply V_BB?',
    answer:
      'V_P = η·V_BB + V_D, where V_D ≈ 0.70 V is the forward diode drop of the silicon emitter junction. Increasing V_BB linearly increases V_P.',
  },
  {
    id: 4,
    question: 'What causes the negative resistance region in a UJT?',
    answer:
      'Once V_E reaches V_P, holes are injected from the p-type emitter into the n-type bar toward B₁. This conductivity modulation drastically reduces R_B1, causing V_E to drop even while emitter current I_E rises.',
  },
  {
    id: 5,
    question: 'Why can a UJT not be used as a linear amplifier?',
    answer:
      'Its switching characteristic is dominated by a regenerative negative resistance region rather than linear current gain, making it suited for oscillators, timers, and SCR/triac triggering instead of linear amplification.',
  },
  {
    id: 6,
    question: 'What waveforms appear across the capacitor C and base-1 resistor R_B1 in a relaxation oscillator?',
    answer:
      'An exponential-ramp sawtooth wave oscillating between V_V and V_P appears across C, while sharp positive trigger spikes appear across R_B1 each time C discharges rapidly.',
  },
  {
    id: 7,
    question: 'What happens if the timing resistor R is made too large or too small in a UJT relaxation oscillator?',
    answer:
      'If R is too large, charging current cannot exceed peak current I_P and the UJT never fires. If R is too small, current stays above valley current I_V so the UJT latches in saturation and stops oscillating.',
  },
  {
    id: 8,
    question: 'Why is the UJT relaxation oscillator frequency nearly independent of V_BB?',
    answer:
      'Both the charging source voltage (V_BB) and the firing threshold (≈ η·V_BB) scale proportionally with V_BB, so V_BB cancels out of the charging time equation T ≈ R C ln(1/(1 − η)).',
  },
];
