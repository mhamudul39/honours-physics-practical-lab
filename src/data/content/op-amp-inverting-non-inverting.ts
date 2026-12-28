import { LabReportContent, VivaItem } from '../sharedTexts';

export const OPAMP_AMP_TEXTS = {
  objective:
    'To determine the closed-loop voltage gain and phase relationship of an operational amplifier (IC 741) in both Inverting (A_v = −R_f / R₁) and Non-Inverting (A_v = 1 + R_f / R₁) configurations for several feedback resistances R_f.',
  formulaBanner:
    'Inverting: A_v = V_out / V_in = −R_f / R₁ (φ = 180°)  ·  Non-Inverting: A_v = V_out / V_in = 1 + R_f / R₁ (φ = 0°)',
};

export const OPAMP_AMP_PRECAUTIONS: string[] = [
  'Verify the ±15 V dual DC power supply polarity (Pin 7 to +15 V, Pin 4 to −15 V on IC 741) with power OFF before energizing the circuit.',
  'Keep the peak output voltage safely below the ±13.5 V saturation rails so the oscilloscope waveform remains an undistorted sine wave.',
  'Keep input resistor R₁ fixed throughout one complete measurement set while varying feedback resistor R_f across multiple ratios.',
  'Ensure the signal generator ground, dual power supply common (0 V), and oscilloscope ground clips are tied to a single common reference node.',
  'Check the phase relationship between CH1 (V_in) and CH2 (V_out) on the dual-trace oscilloscope to confirm 180° inversion in Inverting mode and 0° phase in Non-Inverting mode.',
];

export const OPAMP_AMP_REPORT: LabReportContent = {
  objective: OPAMP_AMP_TEXTS.objective,
  theory: [
    'An ideal operational amplifier has infinite open-loop voltage gain, infinite input impedance, and zero output impedance. With negative feedback connected from the output terminal to the inverting (−) input via resistor R_f, the differential input voltage (V₊ − V₋) is driven nearly to zero (the virtual-short principle).',
    'In the Inverting Amplifier configuration, the non-inverting (+) terminal is grounded, creating a virtual ground at the (−) terminal. Because no current enters the op-amp input, input current V_in / R₁ equals feedback current −V_out / R_f, giving closed-loop gain A_v = V_out / V_in = −R_f / R₁ with a 180° phase inversion between input and output.',
    'In the Non-Inverting Amplifier configuration, V_in is applied directly to the (+) terminal while R₁ and R_f form a voltage divider feeding back to the (−) terminal. Setting V₋ = V₊ = V_in yields V_in = V_out · R₁ / (R₁ + R_f), hence A_v = V_out / V_in = 1 + R_f / R₁ with 0° phase shift (output strictly in-phase with input).',
  ],
  formula:
    'Inverting: A_v = −R_f / R₁  (φ = 180°)   |   Non-Inverting: A_v = 1 + R_f / R₁  (φ = 0°)   |   % Error = |A_meas − A_theory| / |A_theory| × 100%',
  apparatus: [
    'Operational Amplifier IC 741 mounted on breadboard / analog trainer',
    'Precision carbon-film / metal-film resistors: input R₁ (1.0 kΩ / 2.0 kΩ) and feedback R_f (1.0 kΩ – 10.0 kΩ)',
    'Regulated Dual DC Power Supply (±15 V with common 0 V ground)',
    'Sine-wave Audio Function / Signal Generator (1 kHz, 0.2 V – 2.0 V peak)',
    'Dual-Trace Cathode Ray / Digital Oscilloscope (CH1: V_in, CH2: V_out) & AC Voltmeter',
  ],
  procedure: [
    'With the ±15 V dual power supply OFF, assemble the IC 741 Inverting Amplifier circuit with fixed R₁ (e.g., 1.0 kΩ) and an initial feedback resistor R_f.',
    'Connect the 1 kHz sinusoidal signal generator to V_in and attach oscilloscope CH1 across V_in and CH2 across V_out with common grounds.',
    'Switch the ±15 V dual power supply ON and set V_in (e.g., 1.00 V peak) such that the output stays well below ±13.5 V saturation.',
    'Measure peak V_in, peak V_out, and the phase shift (180° inverted) on the dual-trace oscilloscope, then compute A_v = V_out / V_in.',
    'Repeat measurements for at least 3–5 distinct values of R_f (e.g., 1.0, 2.0, 3.3, 4.7, 6.8 kΩ) while keeping R₁ fixed.',
    'Rewire for the Non-Inverting configuration (V_in to pin 3, R₁ from pin 2 to GND) and record V_out and 0° in-phase gain across several R_f values, then plot |A_v| versus R_f / R₁.',
  ],
  discussion: [
    'Plotting measured gain magnitude |A_v| versus R_f / R₁ yields straight lines of slope ≈ 1.00, with intercept ≈ 0 for Inverting mode (180° inverted) and intercept ≈ +1.00 for Non-Inverting mode (0° in-phase).',
    'Small discrepancies (< 1%) between experimental and theoretical closed-loop gain arise from resistor manufacturing tolerances and the finite open-loop gain A_OL of the IC 741.',
  ],
  precautions: OPAMP_AMP_PRECAUTIONS,
};

export const OPAMP_AMP_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is meant by a "virtual ground" in an inverting op-amp amplifier?',
    answer:
      'Because the non-inverting (+) pin is tied to 0 V ground and negative feedback forces the differential input (V₊ − V₋) nearly to zero, the inverting (−) node stays at ~0 V potential even though it is not physically connected to ground.',
  },
  {
    id: 2,
    question: 'Why does the inverting amplifier produce a 180° phase shift between input and output?',
    answer:
      'The input signal drives the inverting (−) terminal, so whenever V_in swings positive, the output swings negative (V_out = −(R_f/R₁) V_in), creating an exact 180° phase inversion.',
  },
  {
    id: 3,
    question: 'Why is the minimum voltage gain magnitude of a non-inverting op-amp amplifier equal to 1?',
    answer:
      'Since A_v = 1 + R_f / R₁ and resistances are non-negative, A_v ≥ 1 always. Setting R_f = 0 (or R₁ = ∞) gives unity gain (A_v = 1), known as a voltage follower or buffer.',
  },
  {
    id: 4,
    question: 'Compare the input impedance of an inverting amplifier with that of a non-inverting amplifier.',
    answer:
      'An inverting amplifier has an input impedance approximately equal to R₁ (moderate), whereas a non-inverting amplifier feeds the signal directly into the (+) op-amp pin with negative feedback, giving an extremely high input impedance (tens to hundreds of MΩ).',
  },
  {
    id: 5,
    question: 'What happens if the expected output V_in × |A_v| exceeds the ±15 V power supply rails?',
    answer:
      'The op-amp enters output saturation (clipping at roughly ±13.5 V for IC 741), flattening the positive and negative peaks of the sine wave and invalidating the linear gain relation.',
  },
  {
    id: 6,
    question: 'Why does an op-amp amplifier use negative feedback instead of operating open-loop?',
    answer:
      'Open-loop gain (~2 × 10⁵) is unstable, temperature-sensitive, and immediately saturates on microvolt signals. Negative feedback makes the closed-loop gain depend almost purely on stable external resistor ratios R_f / R₁ while increasing bandwidth and reducing distortion.',
  },
  {
    id: 7,
    question: 'What is the Gain-Bandwidth Product (GBWP) of IC 741 and how does it affect high-gain measurements?',
    answer:
      'IC 741 has a GBWP of roughly 1 MHz; therefore, increasing closed-loop gain reduces the usable −3 dB bandwidth proportionally (f_c = GBWP / |A_v|). Operating at 1 kHz keeps gain flat and accurate.',
  },
  {
    id: 8,
    question: 'Why is a dual (±15 V) power supply used for standard op-amp AC amplifier experiments?',
    answer:
      'A symmetrical dual supply (+V_CC and −V_EE referenced to 0 V ground) allows AC output waveforms to swing symmetrically both above and below 0 V without requiring DC biasing or coupling capacitors.',
  },
];
