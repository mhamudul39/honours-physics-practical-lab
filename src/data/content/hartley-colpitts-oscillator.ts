import type { LabReportContent, VivaItem } from '../sharedTexts';

export const HARTLEY_COLPITTS_TEXTS = {
  objective:
    'To assemble and operate Hartley (tapped-inductor L₁, L₂) and Colpitts (split-capacitor C₁, C₂) transistor LC oscillators, measure the sinusoidal output period T on an oscilloscope for several L and C tank values in both modes, plot measured frequency f versus 1 / √(L_eq C_eq), and verify the theoretical LC resonance formulas.',
  formulaBanner:
    'Hartley: f = 1 / [2π √((L₁+L₂)C)]   |   Colpitts: f = 1 / [2π √(L C_eq)], C_eq = C₁C₂/(C₁+C₂)   |   f = 1 / T',
};

export const HARTLEY_COLPITTS_PRECAUTIONS: string[] = [
  'Always switch OFF the +12 V DC supply before changing tank inductors (L₁, L₂, L) or capacitors (C, C₁, C₂) or switching between Hartley and Colpitts configurations.',
  'Keep connecting leads to the LC tank circuit short and neat to minimize stray lead inductance and parasitic capacitance that shift high-frequency oscillations.',
  'Use a low-capacitance oscilloscope probe (10× probe in a physical lab) so probe capacitance does not load or detune the LC tank circuit.',
  'Ensure the feedback ratio (L₁/L₂ for Hartley or C₂/C₁ for Colpitts) satisfies the transistor startup gain condition so clean oscillations sustain without distortion.',
  'Measure one full period T accurately on the oscilloscope microsecond timebase before computing f = 1 / T.',
  'Record at least 3 distinct tank settings in Hartley mode and 3 distinct settings in Colpitts mode so both f vs 1/√(LC) graphs determine the slope 1/(2π) reliably.',
];

export const HARTLEY_COLPITTS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the main structural difference between a Hartley oscillator and a Colpitts oscillator?',
    answer:
      'Both use an LC parallel tank circuit for positive feedback, but a Hartley oscillator uses a tapped (split) inductor (L₁ and L₂ in series) with a single capacitor C, whereas a Colpitts oscillator uses a single inductor L with a split capacitive voltage divider (C₁ and C₂ in series).',
  },
  {
    id: 2,
    question: 'How is the 360° Barkhausen phase shift achieved in a transistor Hartley or Colpitts oscillator?',
    answer:
      'The common-emitter transistor amplifier produces 180° phase inversion between base and collector, and the grounded center tap of the LC tank (between L₁ and L₂ in Hartley, or between C₁ and C₂ in Colpitts) provides the remaining 180° phase reversal across the tank ends.',
  },
  {
    id: 3,
    question: 'Write the oscillation frequency formula for a Hartley oscillator with zero mutual inductance.',
    answer:
      'With negligible mutual coupling between L₁ and L₂, the total tank inductance is L_eq = L₁ + L₂, giving f = 1 / [2π √((L₁ + L₂) C)]. If mutual inductance M is present between coils on a common core, L_eq = L₁ + L₂ + 2M.',
  },
  {
    id: 4,
    question: 'Write the equivalent tank capacitance and frequency formula for a Colpitts oscillator.',
    answer:
      'Because C₁ and C₂ are connected in series across the inductor L in the tank loop, the equivalent capacitance is C_eq = (C₁ C₂) / (C₁ + C₂), and the oscillation frequency is f = 1 / [2π √(L C_eq)].',
  },
  {
    id: 5,
    question: 'What is the startup gain condition (Barkhausen amplitude criterion) for Hartley and Colpitts oscillators?',
    answer:
      'For a Hartley oscillator the feedback fraction is β = L₁ / L₂, so the transistor gain must satisfy h_fe ≥ L₂ / L₁ (or A_v ≥ L₂ / L₁). For a Colpitts oscillator β = C₁ / C₂, requiring gain ≥ C₂ / C₁.',
  },
  {
    id: 6,
    question: 'Why is the Colpitts oscillator often preferred over the Hartley oscillator at high radio frequencies (VHF/UHF)?',
    answer:
      'Split capacitors C₁ and C₂ are easier to manufacture accurately without unwanted mutual inductance or tapped-coil winding losses, and transistor junction capacitances simply absorb into C₁ and C₂, giving better high-frequency stability and purer sine waves.',
  },
  {
    id: 7,
    question: 'What is the role of the RF choke (RFC) in a transistor LC oscillator?',
    answer:
      'The RF choke presents very low DC resistance to supply collector bias current from V_CC, while offering very high inductive reactance (X_L = 2πfL) at the oscillation frequency to isolate the AC tank signal from the DC power supply.',
  },
  {
    id: 8,
    question: 'What does the slope of the linear graph of measured frequency f versus 1 / √(L_eq C_eq) represent?',
    answer:
      'Because f = (1 / 2π) · [1 / √(L_eq C_eq)], plotting measured frequency f against 1 / √(L_eq C_eq) yields a straight line through the origin with theoretical slope 1 / (2π) ≈ 0.15915.',
  },
];

export const HARTLEY_COLPITTS_REPORT: LabReportContent = {
  objective: HARTLEY_COLPITTS_TEXTS.objective,
  theory: [
    'Hartley and Colpitts oscillators are tuned LC sinusoidal oscillators widely used in radio-frequency (RF) signal generators. Both employ a common-emitter transistor amplifier (180° phase shift) coupled to a resonant parallel LC tank whose grounded tap delivers another 180° phase shift for sustained positive feedback.',
    'In the Hartley configuration, feedback is derived inductively across a tapped coil (L₁, L₂) giving L_eq = L₁ + L₂ (for uncoupled coils) and oscillation frequency f = 1 / [2π √((L₁ + L₂) C)].',
    'In the Colpitts configuration, feedback is derived capacitively across split capacitors (C₁, C₂) in series, giving C_eq = C₁ C₂ / (C₁ + C₂) and oscillation frequency f = 1 / [2π √(L C_eq)]. Plotting measured f = 1 / T against 1 / √(L_eq C_eq) for both modes verifies the universal LC slope 1 / (2π).',
  ],
  formula:
    'Hartley: f = 1 / [2π √((L₁+L₂)C)]   |   Colpitts: f = 1 / [2π √(L C_eq)], C_eq = C₁C₂/(C₁+C₂)',
  apparatus: [
    'Common-emitter NPN transistor oscillator stage with RF choke and voltage-divider bias',
    'Hartley LC tank network with tapped inductors L₁, L₂ and tuning capacitor C',
    'Colpitts LC tank network with inductor L and split capacitors C₁, C₂',
    'Regulated +12 V DC power supply',
    'High-frequency oscilloscope (CRO/DSO) with microsecond timebase',
  ],
  procedure: [
    'With the +12 V DC supply OFF, select Hartley mode and enter the tapped inductances L₁, L₂ (mH) and tank capacitance C (nF).',
    'Switch ON the DC supply, observe the RF sinusoidal output on the oscilloscope, measure period T (μs), and compute f = 1 / T.',
    'Record at least 3 distinct (L₁, L₂, C) combinations in Hartley mode.',
    'Switch to Colpitts mode, enter tank inductance L (mH) and split capacitances C₁, C₂ (nF), and record T and f for at least 3 distinct combinations.',
    'Plot measured f versus 1 / √(L_eq C_eq) for each mode, obtain the linear slope, and compare against 1 / (2π) and the theoretical formula.',
  ],
  discussion: [
    'Both Hartley and Colpitts tank circuits exhibit clean linear scaling of measured frequency f with 1 / √(L_eq C_eq), confirming the theoretical 1 / (2π) resonance slope.',
    'Small percentage errors arise from coil stray capacitance, tolerance of inductors and capacitors, and oscilloscope microsecond timebase reading precision.',
  ],
  precautions: HARTLEY_COLPITTS_PRECAUTIONS,
};
